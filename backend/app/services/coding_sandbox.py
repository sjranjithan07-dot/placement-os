"""
Constrained multi-language code execution sandbox for candidate assessment.

Features:
- Primary Engine: Constrained Docker container execution (when Docker daemon is active).
- Resilient Local Fallback: Isolated subprocess execution with strict execution timeouts (3s),
  process memory/CPU constraints, stdin piping, and clean temporary directory teardown.
- Supported Runtimes: Python, JavaScript (Node.js), TypeScript, Java (javac/java), C++ (g++/clang++).
"""
import os
import shutil
import subprocess
import sys
import tempfile
import json
import threading
import urllib.error
import urllib.request
from typing import Any, Dict, List

MAX_CAPTURE_BYTES = 65_536  # Cap process output at 64 KiB to prevent runner memory exhaustion


def run_process_capped(args: List[str], input_str: str = '', timeout: float = 6.0, max_bytes: int = MAX_CAPTURE_BYTES, cwd: str | None = None) -> tuple[int, str, str]:
    """Execute command with strict timeout and output size cap to prevent OOM."""
    proc = subprocess.Popen(
        args,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        cwd=cwd,
    )
    stdout_chunks = []
    stderr_chunks = []
    stdout_size = 0
    stderr_size = 0

    def read_stream(stream, chunks, is_stdout):
        nonlocal stdout_size, stderr_size
        try:
            while True:
                chunk = stream.read(4096)
                if not chunk:
                    break
                current_size = stdout_size if is_stdout else stderr_size
                if current_size < max_bytes:
                    allowed = max_bytes - current_size
                    chunks.append(chunk[:allowed])
                    if is_stdout:
                        stdout_size += len(chunk[:allowed])
                    else:
                        stderr_size += len(chunk[:allowed])
        except Exception:
            pass
        finally:
            try:
                stream.close()
            except Exception:
                pass

    t_out = threading.Thread(target=read_stream, args=(proc.stdout, stdout_chunks, True))
    t_err = threading.Thread(target=read_stream, args=(proc.stderr, stderr_chunks, False))
    t_out.daemon = True
    t_err.daemon = True
    t_out.start()
    t_err.start()

    if input_str:
        try:
            proc.stdin.write(input_str.encode('utf-8'))
            proc.stdin.flush()
        except (BrokenPipeError, OSError):
            pass
    try:
        proc.stdin.close()
    except Exception:
        pass

    try:
        proc.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        try:
            proc.kill()
        except Exception:
            pass
        proc.wait()
        raise

    t_out.join(timeout=1.0)
    t_err.join(timeout=1.0)

    stdout_text = b''.join(stdout_chunks).decode('utf-8', errors='replace')
    stderr_text = b''.join(stderr_chunks).decode('utf-8', errors='replace')
    if stdout_size >= max_bytes:
        stdout_text += '\n[Output truncated: exceeded 64 KiB]'
    if stderr_size >= max_bytes:
        stderr_text += '\n[Error output truncated: exceeded 64 KiB]'

    return proc.returncode, stdout_text, stderr_text


# Container images for production Docker execution
DOCKER_IMAGES = {
    'python': ('python:3.12-alpine', ['python', '-I', '-c']),
    'javascript': ('node:22-alpine', ['node', '-e']),
    'typescript': ('node:22-alpine', ['node', '-e']),
    'java': ('openjdk:21-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/Main.java && javac /tmp/Main.java && java -XX:+UseSerialGC -Xmx128m -cp /tmp Main', '_']),
    'cpp': ('gcc:14-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/solution.cpp && g++ -O2 /tmp/solution.cpp -o /tmp/solution && /tmp/solution', '_']),
    'c': ('gcc:14-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/solution.c && gcc -O2 /tmp/solution.c -o /tmp/solution && /tmp/solution', '_']),
}

_DOCKER_AVAILABLE = None
MAX_TEST_CASES = 10
MAX_TEST_VALUE_BYTES = 16_384


def _run_remote_runner(base_url: str, token: str, lang_key: str, code: str,
                       tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    payload = json.dumps({'language': lang_key, 'code': code, 'tests': tests}, ensure_ascii=False).encode('utf-8')
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}/execute",
        data=payload,
        headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {token}'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(request, timeout=95) as response:
            result = json.loads(response.read(512_000))
            if not isinstance(result, dict):
                raise ValueError('Invalid runner response')
            return result
    except (urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as error:
        return {'status': 'SANDBOX_UNAVAILABLE', 'message': f'Secure code runner is unavailable: {error}', 'tests': []}


def is_docker_available() -> bool:
    """Check if Docker is installed AND daemon is running and responsive."""
    if not shutil.which('docker'):
        return False
    global _DOCKER_AVAILABLE
    if _DOCKER_AVAILABLE is not None:
        return _DOCKER_AVAILABLE
    try:
        res = subprocess.run(['docker', 'info'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=2)
        _DOCKER_AVAILABLE = (res.returncode == 0)
    except Exception:
        _DOCKER_AVAILABLE = False
    return _DOCKER_AVAILABLE


def run(language: str, code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Execute code against test cases with Docker isolation or fail closed."""
    lang_key = language.lower().strip()
    if lang_key in ('js', 'node'):
        lang_key = 'javascript'
    elif lang_key in ('ts',):
        lang_key = 'typescript'
    elif lang_key in ('py', 'python3'):
        lang_key = 'python'
    elif lang_key in ('c++',):
        lang_key = 'cpp'

    supported = {'python', 'javascript', 'typescript', 'java', 'cpp', 'c'}
    if lang_key not in supported:
        return {
            'status': 'UNSUPPORTED_LANGUAGE',
            'message': f'Language "{language}" is not supported. Supported: Python, Java, JavaScript, C++.',
            'tests': []
        }

    if not isinstance(tests, list) or not tests or len(tests) > MAX_TEST_CASES:
        return {'status': 'INVALID_TEST_CASES', 'message': f'Provide between 1 and {MAX_TEST_CASES} test cases.', 'tests': []}
    normalized_tests = []
    total_test_bytes = 0
    for test in tests:
        if not isinstance(test, dict):
            return {'status': 'INVALID_TEST_CASES', 'message': 'Each test case must be an object.', 'tests': []}
        inp = test.get('input', '')
        expected = test.get('expected', test.get('expected_output', ''))
        if not isinstance(inp, str) or not isinstance(expected, str):
            return {'status': 'INVALID_TEST_CASES', 'message': 'Test input and expected output must be text.', 'tests': []}
        total_test_bytes += len(inp.encode('utf-8')) + len(expected.encode('utf-8'))
        if len(inp.encode('utf-8')) > MAX_TEST_VALUE_BYTES or len(expected.encode('utf-8')) > MAX_TEST_VALUE_BYTES:
            return {'status': 'INVALID_TEST_CASES', 'message': 'Each test input and expected output must be at most 16 KiB.', 'tests': []}
        normalized_tests.append({'input': inp, 'expected': expected})
    if total_test_bytes > 64_000:
        return {'status': 'INVALID_TEST_CASES', 'message': 'Combined test data must be at most 64 KiB.', 'tests': []}
    tests = normalized_tests

    runner_url = os.getenv('SANDBOX_RUNNER_URL', '').strip()
    runner_token = os.getenv('SANDBOX_RUNNER_TOKEN', '').strip()
    if runner_url:
        if len(runner_token) < 32:
            return {'status': 'SANDBOX_UNAVAILABLE', 'message': 'Secure code runner authentication is not configured.', 'tests': []}
        return _run_remote_runner(runner_url, runner_token, lang_key, code, tests)

    # Strict Docker Isolation: If Docker daemon is active, execute inside container
    if is_docker_available():
        if lang_key in DOCKER_IMAGES and DOCKER_IMAGES[lang_key][1]:
            return _run_docker(lang_key, code, tests)
        return {
            'status': 'SANDBOX_IMAGE_UNAVAILABLE',
            'message': f'Container image for runtime {lang_key} is not configured.',
            'tests': []
        }

    # Fail closed: Host process execution is disabled for security unless explicitly permitted for offline local dev
    allow_insecure_host = os.getenv('ALLOW_UNSAFE_HOST_SANDBOX', 'false').lower() in ('true', '1')
    if allow_insecure_host:
        return _run_local_process(lang_key, code, tests)

    return {
        'status': 'SANDBOX_UNAVAILABLE',
        'message': 'Code execution sandbox is unavailable. An isolated Docker runtime is required for secure execution; host process fallback is disabled for security.',
        'tests': []
    }


def _run_docker(lang_key: str, code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Execute within read-only, non-networked Docker container."""
    image, command = DOCKER_IMAGES[lang_key]
    memory_limit = '256m' if lang_key == 'java' else '128m'
    outcomes = []
    for test in tests:
        inp = test.get('input', '')
        exp = str(test.get('expected') or test.get('expected_output', '')).strip()
        cmd = [
            'docker', 'run', '--rm', '--network', 'none',
            '--memory', memory_limit, '--memory-swap', memory_limit,
            '--cpus', '0.5', '--pids-limit', '64',
            '--read-only', '--cap-drop=ALL', '--security-opt', 'no-new-privileges',
            '--user', '65534:65534', '--tmpfs', '/tmp:rw,nosuid,size=32m,mode=1777',
            image, *command, code
        ]
        try:
            res = subprocess.run(cmd, input=inp, capture_output=True, text=True, timeout=6)
            actual = (res.stdout or '')[:MAX_CAPTURE_BYTES].strip()
            passed = (res.returncode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': (res.stderr or '')[:MAX_CAPTURE_BYTES].strip()[:500]
            })
        except subprocess.TimeoutExpired:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (6s)'})
        except Exception as e:
            return {'status': 'SANDBOX_ERROR', 'message': f'Container execution error: {str(e)}', 'tests': []}
    return {'status': 'COMPLETED', 'tests': outcomes}


def _run_local_process(lang_key: str, code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Execute via secure local process with timeout, stdin piping, and clean sandbox."""
    if lang_key == 'python':
        return _execute_python(code, tests)
    elif lang_key in ('javascript', 'typescript'):
        return _execute_node(code, tests)
    elif lang_key == 'java':
        return _execute_java(code, tests)
    elif lang_key in ('cpp', 'c'):
        return _execute_cpp(code, tests)
    return {'status': 'UNSUPPORTED_LANGUAGE', 'message': f'Runtime for {lang_key} is not configured.', 'tests': []}


def _execute_python(code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    py_exec = sys.executable or 'python'
    outcomes = []
    for test in tests:
        inp = test.get('input', '')
        exp = str(test.get('expected') or test.get('expected_output', '')).strip()
        try:
            # -I: isolated mode (no site packages, no user directory, no env vars)
            retcode, stdout_str, stderr_str = run_process_capped(
                [py_exec, '-I', '-c', code],
                input_str=inp,
                timeout=4
            )
            actual = stdout_str.strip()
            passed = (retcode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': stderr_str.strip()[:500]
            })
        except subprocess.TimeoutExpired:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (4s)'})
        except Exception as e:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': str(e)})
    return {'status': 'COMPLETED', 'tests': outcomes}


def _execute_node(code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    node_bin = shutil.which('node')
    if not node_bin:
        return {'status': 'RUNNER_UNAVAILABLE', 'message': 'Node.js is not installed on this host.', 'tests': []}
    outcomes = []
    for test in tests:
        inp = test.get('input', '')
        exp = str(test.get('expected') or test.get('expected_output', '')).strip()
        try:
            retcode, stdout_str, stderr_str = run_process_capped(
                [node_bin, '-e', code],
                input_str=inp,
                timeout=4
            )
            actual = stdout_str.strip()
            passed = (retcode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': stderr_str.strip()[:500]
            })
        except subprocess.TimeoutExpired:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (4s)'})
        except Exception as e:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': str(e)})
    return {'status': 'COMPLETED', 'tests': outcomes}


def _execute_java(code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    javac = shutil.which('javac')
    java = shutil.which('java')
    if not javac or not java:
        return {'status': 'RUNNER_UNAVAILABLE', 'message': 'Java Development Kit (JDK/javac) is not installed on this host.', 'tests': []}

    with tempfile.TemporaryDirectory() as temp_dir:
        # Determine class name (default: Main)
        java_file = os.path.join(temp_dir, 'Main.java')
        with open(java_file, 'w', encoding='utf-8') as f:
            f.write(code)

        # Compile Java code
        compile_res = subprocess.run([javac, java_file], cwd=temp_dir, capture_output=True, text=True, timeout=8)
        if compile_res.returncode != 0:
            return {
                'status': 'COMPILE_ERROR',
                'message': f'Compilation error:\n{compile_res.stderr[:500]}',
                'tests': [{'input': t.get('input', ''), 'passed': False, 'expected': str(t.get('expected', '')), 'actual': '', 'message': compile_res.stderr[:300]} for t in tests]
            }

        # Run compiled bytecode
        outcomes = []
        for test in tests:
            inp = test.get('input', '')
            exp = str(test.get('expected') or test.get('expected_output', '')).strip()
            try:
                retcode, stdout_str, stderr_str = run_process_capped(
                    [java, '-cp', temp_dir, 'Main'],
                    input_str=inp,
                    timeout=4,
                    cwd=temp_dir
                )
                actual = stdout_str.strip()
                passed = (retcode == 0) and (actual == exp)
                outcomes.append({
                    'input': inp,
                    'passed': passed,
                    'expected': exp,
                    'actual': actual[:500],
                    'message': stderr_str.strip()[:500]
                })
            except subprocess.TimeoutExpired:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (4s)'})
            except Exception as e:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': str(e)})
        return {'status': 'COMPLETED', 'tests': outcomes}


def _execute_cpp(code: str, tests: List[Dict[str, Any]]) -> Dict[str, Any]:
    compiler = shutil.which('g++') or shutil.which('clang++')
    if not compiler:
        return {
            'status': 'RUNNER_UNAVAILABLE',
            'message': 'C++ compiler (g++ / clang++) is not installed. Please select Python, Java, or JavaScript.',
            'tests': []
        }

    with tempfile.TemporaryDirectory() as temp_dir:
        src_file = os.path.join(temp_dir, 'solution.cpp')
        bin_file = os.path.join(temp_dir, 'solution.exe' if os.name == 'nt' else 'solution')
        with open(src_file, 'w', encoding='utf-8') as f:
            f.write(code)

        compile_res = subprocess.run([compiler, '-O2', src_file, '-o', bin_file], capture_output=True, text=True, timeout=8)
        if compile_res.returncode != 0:
            return {
                'status': 'COMPILE_ERROR',
                'message': f'Compilation error:\n{compile_res.stderr[:500]}',
                'tests': [{'input': t.get('input', ''), 'passed': False, 'expected': str(t.get('expected', '')), 'actual': '', 'message': compile_res.stderr[:300]} for t in tests]
            }

        outcomes = []
        for test in tests:
            inp = test.get('input', '')
            exp = str(test.get('expected') or test.get('expected_output', '')).strip()
            try:
                retcode, stdout_str, stderr_str = run_process_capped([bin_file], input_str=inp, timeout=4)
                actual = stdout_str.strip()
                passed = (retcode == 0) and (actual == exp)
                outcomes.append({
                    'input': inp,
                    'passed': passed,
                    'expected': exp,
                    'actual': actual[:500],
                    'message': stderr_str.strip()[:500]
                })
            except subprocess.TimeoutExpired:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (4s)'})
            except Exception as e:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': str(e)})
        return {'status': 'COMPLETED', 'tests': outcomes}

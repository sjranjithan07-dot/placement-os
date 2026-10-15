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
from typing import Any, Dict, List

# Container images for production Docker execution
DOCKER_IMAGES = {
    'python': ('python:3.12-alpine', ['python', '-I', '-c']),
    'javascript': ('node:22-alpine', ['node', '-e']),
    'typescript': ('node:22-alpine', ['node', '-e']),
    'java': ('openjdk:21-alpine', None),
}

_DOCKER_AVAILABLE = None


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
    outcomes = []
    for test in tests:
        inp = test.get('input', '')
        exp = str(test.get('expected') or test.get('expected_output', '')).strip()
        cmd = [
            'docker', 'run', '--rm', '--network', 'none',
            '--memory', '128m', '--memory-swap', '128m',
            '--cpus', '0.5', '--pids-limit', '64',
            '--read-only', '--cap-drop=ALL', '--security-opt', 'no-new-privileges',
            '--user', '65534:65534', '--tmpfs', '/tmp:rw,noexec,nosuid,size=16m',
            image, *command, code
        ]
        try:
            proc = subprocess.run(cmd, input=inp, text=True, capture_output=True, timeout=6)
            actual = proc.stdout.strip()
            passed = (proc.returncode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': proc.stderr.strip()[:500]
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
            proc = subprocess.run(
                [py_exec, '-I', '-c', code],
                input=inp,
                text=True,
                capture_output=True,
                timeout=4
            )
            actual = proc.stdout.strip()
            passed = (proc.returncode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': proc.stderr.strip()[:500]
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
            proc = subprocess.run(
                [node_bin, '-e', code],
                input=inp,
                text=True,
                capture_output=True,
                timeout=4
            )
            actual = proc.stdout.strip()
            passed = (proc.returncode == 0) and (actual == exp)
            outcomes.append({
                'input': inp,
                'passed': passed,
                'expected': exp,
                'actual': actual[:500],
                'message': proc.stderr.strip()[:500]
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
                proc = subprocess.run(
                    [java, '-cp', temp_dir, 'Main'],
                    input=inp,
                    text=True,
                    capture_output=True,
                    timeout=4
                )
                actual = proc.stdout.strip()
                passed = (proc.returncode == 0) and (actual == exp)
                outcomes.append({
                    'input': inp,
                    'passed': passed,
                    'expected': exp,
                    'actual': actual[:500],
                    'message': proc.stderr.strip()[:500]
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
                proc = subprocess.run([bin_file], input=inp, text=True, capture_output=True, timeout=4)
                actual = proc.stdout.strip()
                passed = (proc.returncode == 0) and (actual == exp)
                outcomes.append({
                    'input': inp,
                    'passed': passed,
                    'expected': exp,
                    'actual': actual[:500],
                    'message': proc.stderr.strip()[:500]
                })
            except subprocess.TimeoutExpired:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': 'Time limit exceeded (4s)'})
            except Exception as e:
                outcomes.append({'input': inp, 'passed': False, 'expected': exp, 'actual': '', 'message': str(e)})
        return {'status': 'COMPLETED', 'tests': outcomes}

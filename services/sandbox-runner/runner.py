"""Small internal gateway for constrained Docker code execution."""
import hmac
import json
import os
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


TOKEN = os.getenv('SANDBOX_RUNNER_TOKEN', '')
MAX_BODY = 512_000
MAX_CODE = 50_000
MAX_TESTS = 10
MAX_TEST_VALUE = 16_384
EXECUTION_LOCK = threading.BoundedSemaphore(1)
IMAGES = {
    'python': ('python:3.12-alpine', ['python', '-I', '-c']),
    'javascript': ('node:22-alpine', ['node', '-e']),
    'typescript': ('node:22-alpine', ['node', '-e']),
    'java': ('openjdk:21-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/Main.java && javac /tmp/Main.java && java -XX:+UseSerialGC -Xmx128m -cp /tmp Main', '_']),
    'cpp': ('gcc:14-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/solution.cpp && g++ -O2 /tmp/solution.cpp -o /tmp/solution && /tmp/solution', '_']),
    'c': ('gcc:14-alpine', ['sh', '-c', 'printf "%s" "$1" > /tmp/solution.c && gcc -O2 /tmp/solution.c -o /tmp/solution && /tmp/solution', '_']),
}
REQUIRED_IMAGES = sorted({image for image, _command in IMAGES.values()})


class Handler(BaseHTTPRequestHandler):
    server_version = 'PlacementSandboxRunner/1.0'

    def log_message(self, _format, *_args):
        return

    def _json(self, status, payload):
        data = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path != '/health':
            return self._json(404, {'error': 'Not found'})
        if not TOKEN or len(TOKEN) < 32:
            return self._json(503, {'error': 'Runner authentication is not configured'})
        try:
            subprocess.run(['docker', 'info'], check=True, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=3)
        except Exception:
            return self._json(503, {'error': 'Docker runtime is unavailable'})
        return self._json(200, {'status': 'ok'})

    def do_POST(self):
        if self.path != '/execute':
            return self._json(404, {'error': 'Not found'})
        supplied = self.headers.get('Authorization', '')
        if not TOKEN or len(TOKEN) < 32 or not hmac.compare_digest(supplied, f'Bearer {TOKEN}'):
            return self._json(401, {'error': 'Unauthorized'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            return self._json(400, {'error': 'Invalid content length'})
        if length < 1 or length > MAX_BODY:
            return self._json(413, {'error': 'Request body is too large'})
        try:
            payload = json.loads(self.rfile.read(length))
            lang = str(payload.get('language', '')).lower()
            code = payload.get('code')
            tests = payload.get('tests')
            if lang not in IMAGES or not isinstance(code, str) or not 0 < len(code) <= MAX_CODE:
                return self._json(400, {'error': 'Unsupported language or invalid code'})
            if not isinstance(tests, list) or not 1 <= len(tests) <= MAX_TESTS:
                return self._json(400, {'error': f'Provide 1 to {MAX_TESTS} test cases'})
            total = 0
            for test in tests:
                if not isinstance(test, dict) or not isinstance(test.get('input', ''), str) or not isinstance(test.get('expected', ''), str):
                    return self._json(400, {'error': 'Invalid test case'})
                size = len(test.get('input', '').encode()) + len(test.get('expected', '').encode())
                if size > MAX_TEST_VALUE:
                    return self._json(400, {'error': 'A test case exceeds the 16 KiB limit'})
                total += size
            if total > 64_000:
                return self._json(400, {'error': 'Combined test data exceeds the 64 KiB limit'})
        except (json.JSONDecodeError, AttributeError, TypeError):
            return self._json(400, {'error': 'Invalid JSON request'})

        if not EXECUTION_LOCK.acquire(blocking=False):
            return self._json(429, {'error': 'Runner is busy; retry shortly'})
        try:
            return self._json(200, self._execute(lang, code, tests))
        finally:
            EXECUTION_LOCK.release()

MAX_CAPTURE_BYTES = 65_536  # Cap process output at 64 KiB to prevent runner memory exhaustion


def run_process_capped(args, input_str='', timeout=8.0, max_bytes=MAX_CAPTURE_BYTES):
    """Execute command with strict timeout and output size cap to prevent OOM."""
    proc = subprocess.Popen(
        args,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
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


    @staticmethod
    def _execute(lang, code, tests):
        image, command = IMAGES[lang]
        memory = '256m' if lang == 'java' else '128m'
        outcomes = []
        for test in tests:
            docker_args = [
                'docker', 'run', '--rm', '--network', 'none',
                '--memory', memory, '--memory-swap', memory, '--cpus', '0.5',
                '--pids-limit', '64', '--read-only', '--cap-drop=ALL',
                '--security-opt', 'no-new-privileges', '--user', '65534:65534',
                '--tmpfs', '/tmp:rw,nosuid,size=32m,mode=1777',
                image, *command, code,
            ]
            try:
                retcode, stdout_str, stderr_str = run_process_capped(
                    docker_args, input_str=test.get('input', ''), timeout=8
                )
                actual = stdout_str.strip()
                expected = test.get('expected', '').strip()
                outcomes.append({
                    'input': test.get('input', ''),
                    'passed': retcode == 0 and actual == expected,
                    'expected': expected,
                    'actual': actual[:500],
                    'message': stderr_str.strip()[:500],
                })
            except subprocess.TimeoutExpired:
                outcomes.append({'input': test.get('input', ''), 'passed': False,
                                 'expected': test.get('expected', '').strip(),
                                 'actual': '', 'message': 'Time limit exceeded (8s)'})
            except Exception as error:
                return {'status': 'SANDBOX_ERROR', 'message': str(error)[:500], 'tests': []}
        return {'status': 'COMPLETED', 'tests': outcomes}


if __name__ == '__main__':
    if not TOKEN or len(TOKEN) < 32:
        raise SystemExit('SANDBOX_RUNNER_TOKEN must contain at least 32 characters')
    # Pull once before advertising readiness so the first user request does not
    # time out while Docker downloads a runtime image.
    for image in REQUIRED_IMAGES:
        subprocess.run(['docker', 'pull', image], check=True, timeout=600)
    ThreadingHTTPServer(('0.0.0.0', 8090), Handler).serve_forever()

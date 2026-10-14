"""Run untrusted candidate code only in a constrained container runtime."""
import shutil
import subprocess

IMAGES = {
    'python': ('python:3.12-alpine', ['python', '-I', '-c']),
    'javascript': ('node:22-alpine', ['node', '-e']),
    'typescript': ('node:22-alpine', ['node', '-e']),
}


def run(language: str, code: str, tests: list[dict]) -> dict:
    lang_key = language.lower()
    if lang_key not in IMAGES:
        return {'status': 'UNSUPPORTED_LANGUAGE', 'message': f'Language {language} is not supported in the isolated runner.', 'tests': []}
    if not shutil.which('docker'):
        return {'status': 'SANDBOX_UNAVAILABLE', 'message': 'The isolated code runner is unavailable. Please try again later.', 'tests': []}

    image, command = IMAGES[lang_key]
    outcomes = []
    for test in tests:
        inp = test.get('input', '')
        exp = test.get('expected') or test.get('expected_output', '')
        cmd = ['docker', 'run', '--rm', '--network', 'none', '--memory', '128m', '--memory-swap', '128m', '--cpus', '0.5', '--pids-limit', '64', '--read-only', '--cap-drop=ALL', '--security-opt', 'no-new-privileges', '--user', '65534:65534', '--tmpfs', '/tmp:rw,noexec,nosuid,size=16m', image, *command, code]
        try:
            process = subprocess.run(cmd, input=inp, text=True, capture_output=True, timeout=6)
            actual = process.stdout.strip()
            passed = process.returncode == 0 and actual == exp.strip()
            outcomes.append({'input': inp, 'passed': passed, 'expected': exp.strip(), 'actual': actual[:500], 'message': process.stderr.strip()[:500]})
        except subprocess.TimeoutExpired:
            outcomes.append({'input': inp, 'passed': False, 'expected': exp.strip(), 'actual': '', 'message': 'Time limit exceeded'})
        except OSError:
            return {'status': 'SANDBOX_UNAVAILABLE', 'message': 'The isolated code runner is unavailable. Please try again later.', 'tests': []}
    return {'status': 'COMPLETED', 'tests': outcomes}



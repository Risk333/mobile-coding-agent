from setuptools import setup, find_packages

setup(
    name="mobile-agent-backend",
    version="0.1",
    packages=find_packages(),
    py_modules=["main", "agent_io", "agent_runner", "connection", "crypto", "fs_module", "git_module", "logging_config", "session"],
    install_requires=[
        "websockets",
        "pynacl",
        "qrcode",
        "colorama",
        "python-dotenv",
        "aider-chat==0.86.0",
    ],
    entry_points={
        "console_scripts": [
            "mobile-agent=main:main",
        ],
    },
)

#!/usr/bin/env python3
"""
NONLOCAL — A Quantum Entanglement Simulation and Visualization Platform
Launch script. Starts the FastAPI server with local Qiskit Aer simulator
and serves the React visualization frontend.
"""

import sys
import os
import webbrowser
import uvicorn

# Ensure backend directory is in python path
backend_dir = os.path.join(os.path.dirname(__file__), "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

if __name__ == "__main__":
    host = "127.0.0.1"
    port = 8000
    url = f"http://{host}:{port}"
    print("=" * 65)
    print("  NONLOCAL — Quantum Entanglement Simulation Platform")
    print("  Engine: Qiskit Aer Simulator | Backend: FastAPI | Frontend: React")
    print(f"  Access URL: {url}")
    print("=" * 65)

    uvicorn.run("app.main:app", app_dir=backend_dir, host=host, port=port, reload=False)

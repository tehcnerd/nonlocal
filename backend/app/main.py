"""
NONLOCAL - Understanding Quantum Entanglement
FastAPI Application Entrypoint
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.entanglement import router as entanglement_router
from app.api.measurement import router as measurement_router
from app.api.bell_test import router as bell_test_router

app = FastAPI(
    title="NONLOCAL Quantum Simulation API",
    description="Quantum Entanglement Simulation and Visualization Engine powered by Qiskit and Qiskit Aer",
    version="1.0.0"
)

# Enable CORS for frontend development and local access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the 3 core module routers
app.include_router(entanglement_router)
app.include_router(measurement_router)
app.include_router(bell_test_router)


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app": "NONLOCAL",
        "version": "1.0.0",
        "modules": [
            "Mint the Pair",
            "Flip at an Angle",
            "The Impossible Scoreboard"
        ]
    }


# Mount frontend static build if present (after API routes)
import os
from fastapi.staticfiles import StaticFiles

frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="static")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)

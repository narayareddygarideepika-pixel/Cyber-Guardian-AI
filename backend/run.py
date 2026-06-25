"""Development runner - seeds DB and starts server"""
import asyncio
import subprocess
import sys


async def main():
    print("🛡️  Starting Cyber Guardian AI Backend...")
    print("📦 Seeding database...")
    try:
        import seed
        await seed.seed()
    except Exception as e:
        print(f"⚠️  Seed note: {e}")

    print("🚀 Starting FastAPI server on http://localhost:8000")
    print("📖 API Docs: http://localhost:8000/docs\n")


if __name__ == "__main__":
    asyncio.run(main())
    subprocess.run([sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"])

from app import app
from config.settings import DEBUG, HOST, PORT


if __name__ == "__main__":
    app.run(
        host=HOST,
        port=PORT,
        debug=DEBUG
    )

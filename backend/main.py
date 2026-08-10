from sqlalchemy import create_engine
from dotenv import load_dotenv
from urllib.parse import quote_plus
import os

# Load environment variables from .env
load_dotenv()

# Fetch variables
USER = os.getenv("user")
PASSWORD = os.getenv("password")
HOST = os.getenv("host")
PORT = os.getenv("port")
DBNAME = os.getenv("dbname")

if not all([USER, PASSWORD, HOST, PORT, DBNAME]):
    raise RuntimeError(
        "Missing database configuration. Set user/password/host/port/dbname in .env."
    )

# Percent-encode credentials in case they contain special characters
encoded_user = quote_plus(USER)
encoded_password = quote_plus(PASSWORD)

# Construct the SQLAlchemy connection string
DATABASE_URL = (
    f"postgresql+psycopg2://{encoded_user}:{encoded_password}@{HOST}:{PORT}/{DBNAME}?sslmode=require"
)

# Create the SQLAlchemy engine
engine = create_engine(DATABASE_URL)

# Test the connection
try:
    with engine.connect() as connection:
        print("Connection successful!")
except Exception as e:
    print(f"Failed to connect: {e}")

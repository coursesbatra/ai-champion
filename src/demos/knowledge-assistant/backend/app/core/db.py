from pgvector.psycopg import register_vector
from psycopg import Connection
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.core.config import settings


def _configure(connection: Connection) -> None:
    register_vector(connection)  # lets us pass numpy arrays as vectors


# A pool reuses connections. `with pool.connection() as db:` commits at the end,
# or rolls everything back if an error happens.
pool = ConnectionPool(
    settings.database_url,
    min_size=1,
    max_size=10,
    open=False,
    configure=_configure,
    kwargs={"row_factory": dict_row},  # rows are dictionaries, not tuples
)

import pymysql
from pymysql.cursors import DictCursor 

from config import MYSQL_DB, MYSQL_HOST, MYSQL_PASSWORD, MYSQL_PORT, MYSQL_USER


def get_conn():
    """
    Conexión a MySQL usando los valores de backend/.env (config.py).
    Es el mismo servidor que gestionas con MySQL Workbench o phpMyAdmin: misma IP, puerto y usuario.
    charset utf8mb4 para tildes y emojis en textos.
    """
    return pymysql.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DB,
        charset="utf8mb4",
        cursorclass=DictCursor,
        autocommit=False,
    )

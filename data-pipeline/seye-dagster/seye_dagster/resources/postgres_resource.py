from dagster import EnvVar, ConfigurableResource
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from urllib.parse import quote_plus


class PostgresResource(ConfigurableResource):
    database: str = None

    def get_engine(self) -> Engine:
        """SQLAlchemy 엔진을 반환"""
        dbt_target = EnvVar("DBT_TARGET").get_value("dev")

        # 환경에 따른 연결 정보 가져오기 (설정되지 않은 경우)
        if dbt_target == "dev":
            username = EnvVar("DBT_DEV_USER").get_value()
            password = EnvVar("DBT_ENV_SECRET_DEV_PASSWORD").get_value()
            hostname = EnvVar("DBT_DEV_HOST").get_value()
            port = EnvVar("DBT_DEV_PORT").get_value("5432")
            default_database = EnvVar("DBT_DEV_DBNAME").get_value()
        elif dbt_target == 'prod':
            username = EnvVar("DBT_PROD_USER").get_value()
            password = EnvVar("DBT_ENV_SECRET_PROD_PASSWORD").get_value()
            hostname = EnvVar("DBT_PROD_HOST").get_value()
            port = EnvVar("DBT_PROD_PORT").get_value("5432")
            default_database = EnvVar("DBT_PROD_DBNAME").get_value()
        else:
            raise ValueError(f"DBT_TARGET '{dbt_target}' is not supported.")

        dbname = self.database or default_database
        # SQLAlchemy engine 생성 - 비밀번호 인코딩
        encoded_password = quote_plus(password)
        connection_string = f"postgresql://{username}:{encoded_password}@{hostname}:{port}/{dbname}"
        return create_engine(connection_string)


postgres_resource = PostgresResource()

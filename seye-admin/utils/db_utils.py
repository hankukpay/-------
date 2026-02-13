import os
from urllib.parse import quote_plus
from sqlalchemy import create_engine, inspect

# PostgreSQL 연결 정보
DB_HOST = os.environ.get("SEYE_DB_HOST")
DB_PORT = os.environ.get("SEYE_DB_PORT")
DB_NAME = os.environ.get("SEYE_DB_NAME")
DB_USER = os.environ.get("SEYE_DB_USER")
DB_PASSWORD = os.environ.get("SEYE_DB_PASSWORD")

def init_postgresql_engine(host=None, port=None, database=None, user=None, password=None):
    """
    PostgreSQL 연결 엔진 초기화
    
    환경 변수에서 기본값을 가져오며, 매개변수로 전달된 값이 있으면 우선 사용합니다.
    """
    try:
        # 매개변수가 없으면 환경 변수 값 사용
        host = host or DB_HOST
        port = port or DB_PORT
        database = database or DB_NAME
        user = user or DB_USER
        password = password or DB_PASSWORD
        
        # 필수 정보 확인
        if not all([host, port, database, user, password]):
            return None, "데이터베이스 연결 정보가 불완전합니다."
            
        # 연결 문자열 생성
        encoded_password = quote_plus(password)
        connection_string = f"postgresql://{user}:{encoded_password}@{host}:{port}/{database}"
        engine = create_engine(connection_string)
        return engine, None
    except Exception as e:
        error_msg = f"데이터베이스 연결 오류: {str(e)}"
        return None, error_msg

def save_to_postgresql(df, engine, table_name, schema_name):
    """데이터프레임을 PostgreSQL 테이블에 저장"""
    try:
        # 테이블이 이미 존재하는지 확인
        inspector = inspect(engine)
        if table_name in inspector.get_table_names(schema=schema_name):
            # 테이블이 이미 존재하면 대체
            if_exists = 'replace'
            exists_msg = f"테이블 '{table_name}'이(가) 이미 존재합니다. 덮어쓰기를 진행합니다."
        else:
            if_exists = 'fail'
            exists_msg = None

        # 데이터프레임을 데이터베이스 테이블로 저장
        df.to_sql(name=table_name, con=engine, if_exists=if_exists, index=False, schema=schema_name)
        success_msg = f"데이터가 '{table_name}' 테이블에 성공적으로 저장되었습니다!"
        return True, success_msg, exists_msg
    except Exception as e:
        error_msg = f"데이터베이스 저장 오류: {str(e)}"
        return False, None, error_msg

def get_tables_in_schema(engine, schema_name):
    """지정된 스키마의 모든 테이블 목록을 가져옵니다."""
    try:
        inspector = inspect(engine)
        tables = inspector.get_table_names(schema=schema_name)
        return tables, None
    except Exception as e:
        error_msg = f"테이블 목록 가져오기 오류: {str(e)}"
        return None, error_msg

def run_query(engine, query, params=None):
    """여러 SQL 문을 포함한 스크립트를 실행하고 마지막 결과를 반환합니다."""
    try:
        import pandas as pd
        from sqlalchemy import text
        
        # 트랜잭션 내에서 모든 쿼리 실행
        with engine.begin() as connection:
            # text() 객체로 전체 스크립트 실행
            if params is not None:
                result = connection.execute(text(query), params)
            else:
                result = connection.execute(text(query))
            
            # 결과가 있는 경우 (SELECT 쿼리) 데이터프레임으로 변환
            if result.returns_rows:
                df = pd.DataFrame(result.fetchall())
                if df.empty:
                    return pd.DataFrame(), None
                if result.keys():
                    df.columns = result.keys()
                return df, None
            else:
                # 결과가 없는 경우 빈 데이터프레임 반환
                return pd.DataFrame(), None
    except Exception as e:
        error_msg = f"쿼리 실행 오류: {str(e)}"
        return None, error_msg

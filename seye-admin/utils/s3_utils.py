import os
import uuid
import boto3
from botocore.exceptions import NoCredentialsError, ClientError

# AWS S3 연결 정보
S3_BUCKET = os.environ.get("SEYE_S3_BUCKET", "seye-public-assets-prod-707393627504-ap-northeast-2")
AWS_REGION = os.environ.get("SEYE_AWS_REGION", "ap-northeast-2")

def get_s3_client():
    """S3 클라이언트 객체를 반환합니다."""
    try:
        s3_client = boto3.client(
            's3',
            region_name=AWS_REGION
        )
        return s3_client, None
    except Exception as e:
        error_msg = f"S3 클라이언트 생성 오류: {str(e)}"
        return None, error_msg

def upload_file_to_s3(file_object, filename, content_type="image/png"):
    """
    파일을 S3 버킷에 업로드합니다.
    
    Args:
        file_object: 업로드할 파일 객체
        filename: S3에 저장될 파일 이름
        content_type: 파일 콘텐츠 타입
        
    Returns:
        성공 시 (True, 파일 URL, None)
        실패 시 (False, None, 에러 메시지)
    """
    s3_client, error = get_s3_client()
    if error:
        return False, None, error
    
    if not S3_BUCKET:
        return False, None, "S3 버킷 이름이 설정되지 않았습니다."
    
    try:
        # 파일 업로드
        s3_client.upload_fileobj(
            file_object,
            S3_BUCKET,
            filename,
            ExtraArgs={
                "ContentType": content_type
            }
        )
        
        # 파일 URL 생성
        file_url = f"https://{S3_BUCKET}.s3.{AWS_REGION}.amazonaws.com/{filename}"
        return True, file_url, None
    except NoCredentialsError:
        return False, None, "AWS 자격 증명을 찾을 수 없습니다."
    except ClientError as e:
        return False, None, f"S3 업로드 중 오류 발생: {str(e)}"
    except Exception as e:
        return False, None, f"파일 업로드 중 오류 발생: {str(e)}"

def generate_unique_key():
    """고유한 랜덤 키를 생성합니다."""
    return str(uuid.uuid4())

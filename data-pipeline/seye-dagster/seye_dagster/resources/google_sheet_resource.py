import base64
import gspread
import json
from dagster import ConfigurableResource, EnvVar


class GoogleSheetsResource(ConfigurableResource):
    """Google Sheets API 클라이언트 리소스"""

    # credentials_base64: Optional[str] = None

    @staticmethod
    def get_client() -> gspread.Client:
        """Google Sheets 클라이언트 반환"""
        # self.setup_for_execution()

        credentials_base64 = EnvVar("GOOGLE_SERVICE_ACCOUNT_API_KEY").get_value()
        # Base64 디코딩 및 JSON 파싱
        credentials_json = json.loads(base64.b64decode(credentials_base64).decode('utf-8'))
        return gspread.service_account_from_dict(credentials_json)


gsheets_resource = GoogleSheetsResource()

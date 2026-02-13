from datetime import timedelta

import pandas as pd
import requests
import streamlit as st

# API 설정
URL = "https://pcmap-api.place.naver.com/graphql"
BUSINESS_ID = "1329443938"
BUSINESS_TYPE = "hospital"
BOOKING_BUSINESS_ID = "1240059"
CID_LIST = ["223175", "223176", "223187", "223257"]
PAGE_SIZE = 50

# 헤더 설정
HEADERS = {
    'accept': '*/*',
    'accept-language': 'ko',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://pcmap.place.naver.com',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://pcmap.place.naver.com/hospital/1329443938/review/visitor',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"macOS"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
}

# GraphQL 쿼리
QUERY = """query getVisitorReviews($input: VisitorReviewsInput) {
  visitorReviews(input: $input) {
    items {
      id
      reviewId
      rating
      author {
        id
        nickname
        from
        imageUrl
        borderImageUrl
        objectId
        url
        review {
          totalCount
          imageCount
          avgRating
          __typename
        }
        theme {
          totalCount
          __typename
        }
        isFollowing
        followerCount
        followRequested
        __typename
      }
      body
      thumbnail
      tags
      status
      visitCount
      viewCount
      visited
      created
      reply {
        editUrl
        body
        editedBy
        created
        date
        replyTitle
        isReported
        isSuspended
        status
        __typename
      }
      originType
      item {
        name
        code
        options
        __typename
      }
      language
      highlightRanges {
        start
        end
        __typename
      }
      apolloCacheId
      translatedText
      businessName
      showBookingItemName
      bookingItemName
      votedKeywords {
        code
        iconUrl
        iconCode
        name
        __typename
      }
      userIdno
      loginIdno
      receiptInfoUrl
      hasViewerReacted {
        id
        reacted
        __typename
      }
      nickname
      showPaymentInfo
      representativeVisitDateTime
      showRepresentativeVisitDateTime
      __typename
    }
    starDistribution {
      score
      count
      __typename
    }
    hideProductSelectBox
    total
    showRecommendationSort
    itemReviewStats {
      score
      count
      itemId
      starDistribution {
        score
        count
        __typename
      }
      __typename
    }
    __typename
  }
}"""


def fetch_reviews(page):
    """지정한 페이지의 리뷰 데이터를 가져옵니다."""
    payload = [{
        "operationName": "getVisitorReviews",
        "variables": {
            "input": {
                "businessId": BUSINESS_ID,
                "businessType": BUSINESS_TYPE,
                "item": "0",
                "bookingBusinessId": BOOKING_BUSINESS_ID,
                "page": page,
                "size": PAGE_SIZE,
                "isPhotoUsed": False,
                "includeContent": True,
                "getUserStats": True,
                "includeReceiptPhotos": True,
                "cidList": CID_LIST,
                "getReactions": True,
                "getTrailer": True
            }
        },
        "query": QUERY
    }]

    try:
        response = requests.post(URL, headers=HEADERS, json=payload)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"요청 오류: {e}")
        return None


def reviews_to_dataframe(reviews_data):
    """리뷰 데이터를 DataFrame으로 변환합니다."""
    return pd.json_normalize(reviews_data, sep='_')


def naver_reviews():
    st.title("네이버 리뷰 분석")

    # @st.cache_data(ttl=timedelta(hours=1), show_spinner=False)
    def get_cached_reviews():
        with st.spinner("네이버 리뷰를 가져오는 중..."):
            all_reviews = []
            page = 1

            while True:
                data = fetch_reviews(page)
                if not data or not data[0]["data"]["visitorReviews"]["items"]:
                    break

                items = data[0]["data"]["visitorReviews"]["items"]
                all_reviews.extend(items)
                page += 1

            if all_reviews:
                return reviews_to_dataframe(all_reviews)
            return None

    if st.button("리뷰 가져오기"):
        st.session_state.df = get_cached_reviews()

    if "df" in st.session_state and st.session_state.df is not None:
        st.success(f"총 {len(st.session_state.df)}개의 리뷰를 가져왔습니다!")
        st.dataframe(st.session_state.df)

        # CSV 다운로드 버튼
        csv = st.session_state.df.to_csv(index=False).encode('utf-8-sig')
        st.download_button(
            label="CSV로 다운로드",
            data=csv,
            file_name='naver_reviews.csv',
            mime='text/csv'
        )


if __name__ == "__main__":
    naver_reviews()

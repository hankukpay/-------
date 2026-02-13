"""Facebook ads source settings and constants"""

from typing import Any, Callable, Dict, Iterator, Literal

from dlt.common.schema.typing import TTableSchemaColumns
from facebook_business.adobjects.abstractobject import AbstractObject

TFbMethod = Callable[..., Iterator[AbstractObject]]

DEFAULT_FIELDS = (
    "id",
    "account_id",
    "updated_time",
    "created_time",
    "name",
    "status",
    "effective_status",
)

DEFAULT_AD_ACCOUNT_FIELDS = (
    'id',
    'account_id',
    'account_status',
    'age',
    'amount_spent',
    'balance',
    'business',
    'created_time',
    'currency',
    'disable_reason',
    'min_campaign_group_spend_cap',
    'min_daily_budget',
    'name',
    'owner',
    'spend_cap',
    'timezone_id',
    'timezone_name',
    'timezone_offset_hours_utc'
)

DEFAULT_CAMPAIGN_FIELDS = DEFAULT_FIELDS + (
    "bid_strategy",
    "buying_type",
    "daily_budget",
    "lifetime_budget",
    "objective",
    "spend_cap",
    "start_time",
    "stop_time",
)

DEFAULT_AD_FIELDS = DEFAULT_FIELDS + (
    "adset_id",
    "campaign_id",
    "creative",
    "targeting",
    "tracking_specs",
    "conversion_specs",
)

DEFAULT_ADSET_FIELDS = DEFAULT_FIELDS + (
    "adset_schedule",
    "attribution_spec",
    "bid_amount",
    "bid_strategy",
    "billing_event",
    "campaign_attribution",
    "campaign_id",
    "daily_budget",
    "destination_type",
    "start_time",
    "end_time",
    "lifetime_budget",
    "lifetime_imps",
    "lifetime_spend_cap",
    "max_budget_spend_percentage",
    "min_budget_spend_percentage",
    "multi_optimization_goal_weight",
    "optimization_goal",
    "optimization_sub_event",
    "promoted_object",
    "targeting",
)

DEFAULT_ADCREATIVE_FIELDS = (
    "id",
    "name",
    "status",
    "thumbnail_url",
    "object_story_spec",
    "effective_object_story_id",
    "call_to_action_type",
    "object_type",
    "template_url",
    "url_tags",
    "instagram_actor_id",
    "product_set_id",
)

DEFAULT_LEAD_FIELDS = (
    "id",
    "created_time",
    "ad_id",
    "ad_name",
    "adset_id",
    "adset_name",
    "campaign_id",
    "campaign_name",
    "form_id",
    "field_data",
)

DEFAULT_INSIGHT_FIELDS = (
    "account_currency",
    "account_id",
    "account_name",
    "actions",
    "ad_id",
    "ad_name",
    "adset_id",
    "adset_name",
    "buying_type",
    "campaign_id",
    "campaign_name",
    "clicks",
    "conversions",
    "cost_per_conversion",
    "cost_per_inline_link_click",
    "cost_per_inline_post_engagement",
    "cost_per_unique_click",
    "cost_per_unique_inline_link_click",
    "cpc",
    "cpm",
    "cpp",
    "created_time",
    "ctr",
    "date_start",
    "date_stop",
    "frequency",
    "impressions",
    "inline_link_click_ctr",
    "inline_link_clicks",
    "inline_post_engagement",
    "objective",
    "optimization_goal",
    "outbound_clicks",
    "reach",
    "social_spend",
    "spend",
    "updated_time",
    "unique_ctr",
    "website_ctr",
)

TInsightsLevels = Literal["account", "campaign", "adset", "ad"]

INSIGHTS_PRIMARY_KEY = ("campaign_id", "adset_id", "ad_id", "date_start")

ALL_STATES = {
    "effective_status": [
        "ACTIVE",
        "PAUSED",
        "DELETED",
        "PENDING_REVIEW",
        "DISAPPROVED",
        "PREAPPROVED",
        "PENDING_BILLING_INFO",
        "CAMPAIGN_PAUSED",
        "ARCHIVED",
        "ADSET_PAUSED",
    ]
}

TInsightsBreakdownOptions = Literal[
    "ads_insights",
    "ads_insights_age_and_gender",
    "ads_insights_country",
    "ads_insights_platform_and_device",
    "ads_insights_region",
    "ads_insights_dma",
    "ads_insights_hourly_advertiser",
]

ALL_ACTION_ATTRIBUTION_WINDOWS = (
    "1d_click",
    "7d_click",
    "28d_click",
    "1d_view",
    "7d_view",
    "28d_view",
)

ALL_ACTION_BREAKDOWNS = ("action_type", "action_target_id", "action_destination")

INSIGHTS_BREAKDOWNS_OPTIONS: Dict[TInsightsBreakdownOptions, Any] = {
    "ads_insights": {"breakdowns": (), "fields": ()},
    "ads_insights_age_and_gender": {
        "breakdowns": ("age", "gender"),
        "fields": ("age", "gender"),
    },
    "ads_insights_country": {"breakdowns": ("country",), "fields": ("country",)},
    "ads_insights_platform_and_device": {
        "breakdowns": ("publisher_platform", "platform_position", "impression_device"),
        "fields": ("publisher_platform", "platform_position", "impression_device"),
    },
    "ads_insights_region": {"breakdowns": ("region",), "fields": ("region",)},
    "ads_insights_dma": {"breakdowns": ("dma",), "fields": ("dma",)},
    "ads_insights_hourly_advertiser": {
        "breakdowns": ("hourly_stats_aggregated_by_advertiser_time_zone",),
        "fields": ("hourly_stats_aggregated_by_advertiser_time_zone",),
    },
}

INSIGHT_FIELDS_TYPES: TTableSchemaColumns = {
    "campaign_id": {"data_type": "bigint"},
    "adset_id": {"data_type": "bigint"},
    "ad_id": {"data_type": "bigint"},
    "date_start": {"data_type": "timestamp"},
    "date_stop": {"data_type": "timestamp"},
    "reach": {"data_type": "bigint"},
    "impressions": {"data_type": "bigint"},
    "frequency": {"data_type": "decimal"},
    "clicks": {"data_type": "bigint"},
    "unique_clicks": {"data_type": "bigint"},
    "ctr": {"data_type": "decimal"},
    "unique_ctr": {"data_type": "decimal"},
    "cpc": {"data_type": "decimal"},
    "cpm": {"data_type": "decimal"},
    "cpp": {"data_type": "decimal"},
    "spend": {"data_type": "decimal"},
}

INVALID_INSIGHTS_FIELDS = [
    "impression_device",
    "publisher_platform",
    "platform_position",
    "age",
    "gender",
    "country",
    "placement",
    "region",
    "dma",
    "hourly_stats_aggregated_by_advertiser_time_zone",
]

FACEBOOK_INSIGHTS_RETENTION_PERIOD = 37  # months

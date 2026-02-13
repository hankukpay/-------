from dagster import run_status_sensor, RunStatusSensorContext, DagsterRunStatus
from dagster_slack import SlackResource


@run_status_sensor(
    run_status=DagsterRunStatus.FAILURE,
)
def report_failure_sensor(context: RunStatusSensorContext, slack: SlackResource):
    dagster_ui_base_url = "https://dg.seyeclinic.com"

    run_link = f"<{dagster_ui_base_url}/runs/{context.dagster_run.run_id}|View Run>"

    message = f"""
:x: *Dagster Run Failed* :x:

*Job Name:* `{context.dagster_run.job_name}`
*Run ID:* `{context.dagster_run.run_id}` {run_link}

*Error Message:*
{context.dagster_event.message}
"""
    slack.get_client().chat_postMessage(
        channel="#seye-homepage-alert",
        text=message,
        mrkdwn=True
    )

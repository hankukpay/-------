# crmmarketing sources
dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_crmmarketing_prod__bitnami_wordpress"}' > models/staging/crmmarketing/_bitnami_wordpress__sources.yml

dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_crmmarketing_prod__crmmarketing"}' > models/staging/crmmarketing/_crmmarketing__sources.yml

# palette sources
dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_palette_prod__public"}' > models/staging/palette/_public__sources.yml

# seye sources
dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_seye_prod__external_data"}' > models/staging/seye/_external_data__sources.yml

dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_seye_prod__public"}' > models/staging/seye/_public__sources.yml

dbt --quiet run-operation generate_source --args '{"schema_name": "fdw_seye_public_db__seye_tm"}' > models/staging/seye/_seye_tm__sources.yml

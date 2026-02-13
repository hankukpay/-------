pkill -f "/home/ubuntu/seye/pltt-labs/.venv/bin/python .*streamlit run app/main.py"
source .venv/bin/activate
uv sync
nohup streamlit run app/main.py --server.address 0.0.0.0 --server.port 8601 &>>app.log & disown

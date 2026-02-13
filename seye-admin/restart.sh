pkill -f "/home/ubuntu/seye/seye-admin/.venv/bin/python3 .*streamlit run streamlit_app.py"
source .venv/bin/activate
uv sync
nohup streamlit run streamlit_app.py --server.address 0.0.0.0 --server.port 8501 &>>app.log & disown

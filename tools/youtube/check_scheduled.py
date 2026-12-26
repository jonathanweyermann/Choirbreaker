"""Asks YouTube how the third batch stands: privacy, publish time, processing.   python tools/youtube/check_scheduled.py"""
import json
from schedule_shorts import STATE, TOKEN
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
state = {k: v for k, v in json.loads(STATE.read_text()).items() if k.startswith('v3/')}
creds = Credentials.from_authorized_user_file(str(TOKEN))
if not creds.valid: creds.refresh(Request())
yt, ids = build('youtube', 'v3', credentials=creds), {v['id']: k for k, v in state.items()}
for i in range(0, len(ids), 50):
    for it in yt.videos().list(part='snippet,status,processingDetails,contentDetails', id=','.join(list(ids)[i:i + 50])).execute()['items']:
        s = it['status']; print(ids[it['id']], '|', it['snippet']['title'], '|', s['privacyStatus'], s.get('publishAt'), '|', s['uploadStatus'], it.get('processingDetails', {}).get('processingStatus'), it['contentDetails']['duration'], '| kids:', s.get('madeForKids'), '|', it['snippet']['description'].split('\n')[0])

"""Local model protocol check, with an in-memory response and no network."""
import json,sys
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parent/'bridge'))
import worker
from speech import _frames_to_wav
import sounddevice
assert _frames_to_wav([bytes(100)],16000).startswith(b'RIFF')
with patch.object(worker.http.client,'HTTPConnection') as fake:
    c=fake.return_value
    response=c.getresponse.return_value
    response.status=200
    response.read.return_value=b'{"message":{"content":"open calculator"}}'
    result=worker.handle(dict(op='ask',text='Summarize',context='SAMPLE ONLY'))
    fake.assert_called_once_with('127.0.0.1',11434,timeout=18)
    method,path,body,headers=c.request.call_args.args
    payload=json.loads(body)
    assert method=='POST' and path=='/api/chat'
    assert payload['options']['num_ctx']==1536 and 'tools' not in payload
    assert 'SAMPLE ONLY' in payload['messages'][-1]['content']
    assert result=={'message':'open calculator'}
    response.status=404
    assert 'unavailable' in worker.chat('test','')
print('PASS isolated imports, WAV, mock Ollama request and response isolation')

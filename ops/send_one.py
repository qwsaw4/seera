#!/usr/bin/env python3
"""Print one message from a batch file, ready to hand to the mail tool.

Usage: python3 ops/send_one.py <batch.md> <n>
Writes the body to /tmp/outreach-msg-<n>.txt and prints JSON:
  {"to": "...", "subject": "...", "body_path": "/tmp/outreach-msg-<n>.txt"}
Nothing is sent here; the caller sends with the printed values.
"""
import json, re, sys

def main(path, n):
    s = open(path, encoding='utf-8').read()
    blocks = re.findall(r'## \d+\..*?(?=\n## \d+\.|\Z)', s, re.S)
    b = blocks[int(n) - 1]
    to = re.search(r'To: (\S+)', b).group(1)
    subject = re.search(r'Subject: (.+)', b).group(1).strip()
    body = b.split('```')[1].strip() + '\n'
    out = f'/tmp/outreach-msg-{n}.txt'
    open(out, 'w', encoding='utf-8').write(body)
    subj = f'/tmp/outreach-subj-{n}.txt'
    open(subj, 'w', encoding='utf-8').write(subject)
    print(json.dumps({'to': to, 'subject': subject, 'body_path': out, 'subject_path': subj}, ensure_ascii=False))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

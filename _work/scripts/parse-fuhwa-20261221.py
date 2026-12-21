from pathlib import Path

source = Path('_work/scripts/parse-fuhwa-20261022.py').read_text(encoding='utf-8')
source = source.replace('20261022', '20261221').replace('2026/10/22', '2026/12/21')
exec(compile(source, '_work/scripts/parse-fuhwa-20261221.py', 'exec'))

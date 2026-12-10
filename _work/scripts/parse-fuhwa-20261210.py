from pathlib import Path

source = Path('_work/scripts/parse-fuhwa-20261022.py').read_text(encoding='utf-8')
source = source.replace('20261022', '20261210').replace('2026/10/22', '2026/12/10')
exec(compile(source, '_work/scripts/parse-fuhwa-20261210.py', 'exec'))

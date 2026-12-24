"""Escribe la clave .p8 de Apple (variable ASC_KEY_P8) en un archivo, aunque al pegarla se hayan perdido los saltos de línea. Nunca la enseña."""
import base64, os, re, sys, textwrap
t = os.environ.get('ASC_KEY_P8', '').replace('\\n', '\n')
c = re.sub(r'\s+', '', re.sub(r'-----[A-Z ]+-----', '', t))
try:
    d = base64.b64decode(c, validate=True)
    if b'PRIVATE KEY' in d:  # han pegado el archivo entero en base64
        c = re.sub(r'\s+', '', re.sub(r'-----[A-Z ]+-----', '', d.decode())); d = base64.b64decode(c, validate=True)
    assert d[:1] == b'\x30' and 100 < len(d) < 400
except Exception:
    sys.exit('::error::ASC_KEY_P8 no parece la clave de Apple. Pega el contenido completo del archivo .p8, desde BEGIN hasta END.')
with os.fdopen(os.open(sys.argv[1], os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f:
    f.write('-----BEGIN PRIVATE KEY-----\n' + '\n'.join(textwrap.wrap(c, 64)) + '\n-----END PRIVATE KEY-----\n')

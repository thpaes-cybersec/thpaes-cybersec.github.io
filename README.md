# thpaes-cybersec.github.io

Portfólio pessoal de Thiago Paes, publicado com GitHub Pages em **https://thpaes-cybersec.github.io**.

Site estático em HTML e CSS, sem JavaScript, sem rastreadores e sem dependências externas, no visual da [ACID](https://github.com/ACID-Org).

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | Página principal |
| `404.html` | Página de erro |
| `assets/css/style.css` | Estilos (cores e fontes da ACID) |
| `assets/fonts/` | Space Grotesk e JetBrains Mono, com as licenças SIL OFL 1.1 |
| `assets/img/` | Logo, ícones e imagem de compartilhamento (`og.png`) |
| `assets/Curriculo_Thiago_Paes.pdf` | Currículo para download |

## Como testar localmente

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

## Publicação

Todo push na branch `main` é publicado automaticamente pelo GitHub Pages.

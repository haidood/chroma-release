<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Chroma Audio — XML Sitemap</title>
        <style>
          :root { --bg:#040507; --panel:#0e1118; --hdr:#080a0f; --border:#28303d; --text:#eaeff5; --muted:#8993a4; --cyan:#6ec3e4; --green:#2db987; }
          * { box-sizing:border-box; margin:0; padding:0; }
          body { background:var(--bg); color:var(--text); font-family:'Segoe UI',-apple-system,sans-serif; padding:28px 20px 60px; }
          .wrap { max-width:1080px; margin:0 auto; }
          .hdr { background:var(--hdr); border:1px solid var(--border); border-radius:10px; padding:18px 22px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:14px; }
          .pills { display:flex; flex-wrap:wrap; gap:8px; }
          .pill { color:var(--cyan); text-decoration:none; font-family:Consolas,monospace; font-size:12px; padding:5px 10px; border:1px solid var(--border); border-radius:5px; background:#0b0e14; }
          .pill:hover { border-color:var(--cyan); }
          h1 { font-size:20px; margin:8px 0 4px; }
          .sub { font-size:13px; color:var(--muted); }
          table { width:100%; border-collapse:collapse; background:var(--panel); border:1px solid var(--border); border-radius:10px; overflow:hidden; font-size:13px; }
          th { background:var(--hdr); text-align:left; padding:10px 14px; border-bottom:1px solid var(--border); font-family:Consolas,monospace; font-size:11.5px; color:var(--muted); text-transform:uppercase; }
          td { padding:10px 14px; border-bottom:1px solid #181d27; vertical-align:middle; }
          tr:hover td { background:#131823; }
          a.url { color:var(--text); font-family:Consolas,monospace; font-size:12.5px; text-decoration:none; word-break:break-all; }
          a.url:hover { color:var(--cyan); text-decoration:underline; }
          .prio { font-family:Consolas,monospace; color:var(--green); font-weight:700; }
          .thumb { width:64px; height:36px; object-fit:cover; border-radius:4px; border:1px solid var(--border); display:block; background:#06080c; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="hdr">
            <div>
              <img src="docs/assets/chroma_logo.svg" alt="Chroma Audio" style="height:20px;width:auto;display:block;margin-bottom:8px;"/>
              <h1>Chroma Audio Suite — XML &amp; Image Sitemap</h1>
              <div class="sub">Canonical index: <xsl:value-of select="count(s:urlset/s:url)"/> URLs &amp; previews for Googlebot, Bingbot &amp; AI retrieval agents.</div>
            </div>
            <div class="pills">
              <a class="pill" href="./">Storefront</a>
              <a class="pill" href="download/">Download</a>
              <a class="pill" href="free-vst-plugins/">Free Plugins</a>
              <a class="pill" href="compare/">Compare</a>
              <a class="pill" href="audio-demos/">Audio Demos</a>
              <a class="pill" href="benchmarks/">Benchmarks</a>
              <a class="pill" href="ai-index/">AI Index</a>
              <a class="pill" href="ai-catalog.json">JSON Catalog</a>
              <a class="pill" href="pocket/">Pocket App</a>
              <a class="pill" href="feed.xml">RSS Feed</a>
              <a class="pill" href="llms.txt">llms.txt</a>
              <a class="pill" href="AGENTS.md">AGENTS.md</a>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Preview</th>
                <th>Canonical URL</th>
                <th>Priority</th>
                <th>Changefreq</th>
                <th>Last Modified</th>
              </tr>
            </thead>
            <tbody>
              <xsl:for-each select="s:urlset/s:url">
                <tr>
                  <td>
                    <xsl:if test="image:image/image:loc">
                      <a href="{s:loc}">
                        <img class="thumb" src="{image:image/image:loc}" alt="{image:image/image:title}"/>
                      </a>
                    </xsl:if>
                  </td>
                  <td>
                    <a class="url" href="{s:loc}"><xsl:value-of select="s:loc"/></a>
                    <div style="font-size:11.5px;color:#8993a4;margin-top:2px;"><xsl:value-of select="image:image/image:title"/></div>
                  </td>
                  <td class="prio"><xsl:value-of select="s:priority"/></td>
                  <td style="color:#b4c0ce;"><xsl:value-of select="s:changefreq"/></td>
                  <td style="font-family:Consolas,monospace;color:#8993a4;"><xsl:value-of select="s:lastmod"/></td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>

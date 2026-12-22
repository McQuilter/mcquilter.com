import Link from "next/link";
import { ARCHIVE_IMAGES } from "../../lib/archive-images";

type Entry = { name: string; url: string; note: string };
type Group = { title: string; intro: string; entries: Entry[] };

const GROUPS: Group[] = [
  {
    title: "Museums and collections",
    intro: "The great public quilt collections, most of them searchable online for free.",
    entries: [
      { name: "International Quilt Museum, Lincoln, Nebraska", url: "https://www.internationalquiltmuseum.org/collections", note: "The world's largest publicly held quilt collection, 1600s to today. Start with the collection highlights." },
      { name: "Smithsonian National Quilt Collection", url: "https://www.si.edu/spotlight/national-quilt-collection", note: "500+ quilts, mainly American, across 250 years. Many images are CC0 (see Public images below)." },
      { name: "Metropolitan Museum of Art", url: "https://www.metmuseum.org/art/collection/search/13884", note: "American quilts and coverlets; look for the Open Access (CC0) icon on each object." },
      { name: "V&A, London — quilting and patchwork", url: "https://www.vam.ac.uk/collections/quilting-and-patchwork", note: "17th-century court robes to prison quilts, kantha, and Faith Ringgold. Images are not CC0 — link, don't embed." },
      { name: "Quilters' Guild Museum Collection, York", url: "https://www.quiltmuseum.org.uk/collections/heritage/", note: "Home of the 1718 Silk Patchwork Coverlet, the earliest dated British patchwork." },
      { name: "American Folk Art Museum, New York", url: "https://folkartmuseum.org/exhibitions/an-ecology-of-quilts-the-natural-history-of-american-textiles/", note: "600+ quilts, 18th to 20th century." },
      { name: "Quilters Hall of Fame, Marion, Indiana", url: "https://quiltershalloffame.net/eleanor-burns/", note: "Honouree biographies — Eleanor Burns, Jinny Beyer, and generations of makers — in Marie Webster's house." },
    ],
  },
  {
    title: "Archives and databases",
    intro: "Where the documented record lives: searchable quilts, oral histories, and scholarly essays.",
    entries: [
      { name: "The Quilt Index", url: "https://quiltindex.org/", note: "Launched 2003 (Michigan State University and the Quilt Alliance). Searchable quilts from documentation projects, museums, and private collections. Images need contributor permission to reuse — link to records." },
      { name: "World Quilts (International Quilt Museum)", url: "https://worldquilts.quiltstudy.org/americanstory/node/170", note: "Scholarly essays: the American Story, the 1971 Story, Red Cross quilts, and more." },
      { name: "Quilt Alliance projects", url: "https://quiltindex.org/collections/documentation-projects/52-153-1/", note: "Quilters' S.O.S. oral histories (archived at the Library of Congress), Quilt Treasures, Boxes Under the Bed." },
      { name: "Lost Quilt Come Home", url: "https://lostquilt.com/index_php/links/international/", note: "Registry and links for lost and stolen quilts, with international guild links." },
    ],
  },
  {
    title: "Books and reference, free to read",
    intro: "Public-domain and open reference works. A free pattern is not the same as public domain — check each source's terms.",
    entries: [
      { name: "Marie Webster, Quilts: Their Story and How to Make Them (1915)", url: "https://www.gutenberg.org/ebooks/24682", note: "The first American book on quilting history, free at Project Gutenberg (public domain in the USA)." },
      { name: "Barbara Brackman's Quilt Detective newsletters", url: "https://quiltindex.org/ephemera/publications/64-193-8/", note: "Pattern dating, machine quilting, and temperance symbolism — fact separated from folklore." },
      { name: "Britannica: Quilting", url: "https://www.britannica.com/art/quilting/The-quilt-revival", note: "The revival, magazines, guilds, and museums in one dated but authoritative overview." },
      { name: "Heritage Crafts: hand quilting in a frame", url: "https://heritagecrafts.org.uk/craft/hand-quilting-in-a-frame/", note: "Welsh and North Country wholecloth, quilt-stamping, and the endangered-craft listing." },
      { name: "The Spruce Crafts free quilt blocks", url: "https://www.thesprucecrafts.com/free-quilt-block-patterns-4051139", note: "Janet Wickell's free block patterns. Personal use — read the terms." },
    ],
  },
  {
    title: "Guilds and associations",
    intro: "The institutions quilters built for themselves. Membership usually costs money; the history and exhibition pages are free.",
    entries: [
      { name: "Studio Art Quilt Associates (SAQA)", url: "https://www.saqa.com/", note: "Founded 1989 by Yvonne Porcella. Art-quilt exhibitions and Art Quilt Quarterly." },
      { name: "American Quilter's Society (AQS)", url: "https://www.americanquilter.com/quiltweek/special-exhibits/", note: "QuiltWeek shows, contests, and magazine. Paducah is its flagship." },
      { name: "France Patchwork / European Quilt Association", url: "https://patchwork-europe.eu/en/pays_artistes/europe/", note: "France Patchwork (founded 1984) and the European guilds, via the Carrefour Européen du Patchwork." },
    ],
  },
  {
    title: "Shows and festivals",
    intro: "Where quilts meet the public now. Dates change — check the organiser before travelling.",
    entries: [
      { name: "Sisters Outdoor Quilt Show, Oregon", url: "https://www.soqs.org/", note: "Free, outdoors, one Saturday each July (10 Jul 2027). Claims largest outdoor quilt show." },
      { name: "Festival of Quilts, Birmingham NEC", url: "https://www.thefestivalofquilts.co.uk/whats-on/", note: "Europe's largest quilt show, late July / early August." },
      { name: "AQS QuiltWeek, Paducah", url: "https://www.americanquilter.com/quiltweek/show/paducah-2026/", note: "The American Quilter's Society flagship show each spring." },
      { name: "International Quilt Festival, Houston — ended 2026", url: "https://www.quilts.com/international-quilt-festival-ends/", note: "For decades the world's largest quilt show. Quilts, Inc. announced 14 Dec 2026 that November 2026 was the last. Kept here as an archive link: archives record endings." },
    ],
  },
  {
    title: "Modern communities",
    intro: "Where quilters actually talk now. Sizes change fast and sources disagree, so no member counts are published here.",
    entries: [
      { name: "r/quilting (Reddit)", url: "https://redpulse.io/subreddit-research/r/quilting/", note: "The big quilting subreddit, created 2010. Finish Friday, help threads, and a very active show-and-tell." },
      { name: "QuiltingBoard.com", url: "https://thehiveindex.com/communities/quilting-board/", note: "The long-running forum: tutorials, swaps, and help with every technique." },
      { name: "Quilt Inspiration (blog)", url: "https://quiltinspiration.blogspot.com/search/label/Denyse%20Schmidt", note: "A long-running roundup of quilts worth looking at, designer by designer." },
    ],
  },
  {
    title: "Charity and community quilting",
    intro: "Quilts doing public work. Requirements (size, materials, washing) change — check each organisation's current guidelines before sewing.",
    entries: [
      { name: "Quilts of Valor Foundation", url: "https://www.qovf.org/", note: "Founded 2003. Quilts for service members and veterans touched by war." },
      { name: "Project Linus", url: "https://www.projectlinus.org/", note: "Handmade blankets for children in need, through local chapters." },
      { name: "Bags of Love", url: "https://bagsofloveinc.org/", note: "Quilts and care bags for children in crisis." },
    ],
  },
  {
    title: "Public images you can legally use",
    intro: "CC0-first: download and host with a credit line, don't hotlink. Keep a licence note for every image you use.",
    entries: [
      { name: "Smithsonian Open Access (CC0)", url: "https://www.si.edu/openaccess/faq", note: "The best source. Only items marked CC0; credit is good practice even though it isn't required. Try the Ohio Star, c.1880, and the Gee's Bend-style string quilt." },
      { name: "Smithsonian: Ohio Star, c.1880", url: "https://www.si.edu/object/ohio-star:saam_2017.24.27", note: "A CC0 historic quilt image, ready to download and host." },
      { name: "Smithsonian: Crazy Quilt, c.1901–29", url: "https://www.si.edu/object/crazy-quilt:saam_2017.24.35", note: "Victorian crazy quilting in CC0." },
      { name: "Wikimedia Commons: Category Quilting", url: "https://commons.wikimedia.org/wiki/Category:Quilting", note: "Per-file licences — check every file before using it." },
      { name: "Wikimedia Commons: Category Quilt art", url: "https://commons.wikimedia.org/wiki/Category:Quilt_art", note: "Includes National Gallery of Art Index of American Design quilt watercolours (CC0)." },
      { name: "Library of Congress: rights guidance", url: "https://ask.loc.gov/faq/305466", note: "The Library doesn't own the rights; check each item. US pre-1930 and US government works are public domain." },
    ],
  },
  {
    title: "More museums and collections",
    intro: "Regional quilt museums and meta-directories. Founding dates from the International Quilt Museum's 1971 Story.",
    entries: [
      { name: "Shelburne Museum, Vermont", url: "https://www.cincinnatiartmuseum.org/art/exhibitions/exhibition-archive/2008-exhibitions/masterpiece-quilts-from-the-shelburne-museum/", note: "400+ American quilts; the first museum to exhibit quilts as art, in 1952." },
      { name: "World Quilts: the museum boom", url: "https://worldquilts.quiltstudy.org/1971story/node/188", note: "How quilt museums spread from San Jose (1977) to Iowa (2016), and Quilt National from 1979." },
      { name: "GWU Textile Museum: textile communities", url: "https://museum.gwu.edu/textile-communities", note: "A meta-directory of textile museums and communities — a nexus worth emulating." },
      { name: "LIU Palmer LibGuide: American Quiltmaking", url: "https://liupalmer.libguides.com/Quiltmaking", note: "A library guide listing quilt museums and research sources." },
    ],
  },
  {
    title: "Free patterns and pattern libraries",
    intro: "Fabric-company pattern libraries. Free is not public domain: most PDFs are personal-use, sometimes charity or small-sale — read each PDF's terms, link don't re-host.",
    entries: [
      { name: "Moda Fabrics inspiration and free patterns", url: "https://my.modafabrics.com/inspiration-resources/quiltcon-25-recap-and-free-moda-bakery-pattern-downloads", note: "Moda Bake Shop patterns and Blockheads sew-alongs." },
      { name: "Free quilt patterns roundup (Sewist Studio)", url: "https://sewist.studio/blog/free-quilt-patterns", note: "Dated, re-checked roundup of manufacturer libraries — Robert Kaufman, Fat Quarter Shop, Missouri Star, and more. Copy its practice: re-check dates." },
      { name: "Fabric manufacturers' free project pages", url: "https://thecraftyquilter.com/2020/08/list-of-fabric-manufacturers-free-project-pages/", note: "Andover, Windham, Connecting Threads, Benartex, Michael Miller, and others in one list." },
      { name: "8 resources for free quilt block patterns", url: "https://thecraftyquilter.com/2021/01/8-resources-for-free-quilt-block-patterns/", note: "Quilter's Cache, Generations Quilt Patterns, Patchwork Square, and more block libraries." },
    ],
  },
  {
    title: "Magazines, podcasts, and video",
    intro: "Quilting media, past and present. Subscriptions pay for most of it; plenty is free to sample.",
    entries: [
      { name: "Quilting magazines roundup", url: "https://niftyfiftyquilting.com/learn/magazines", note: "American Patchwork & Quilting, Quiltmaker, McCall's Quilting, Love of Quilting, Modern Patchwork, and the UK titles." },
      { name: "SAQA Art Quilt Quarterly (sample issue)", url: "https://www.saqa.com/sites/default/files/publication-pdf/SAQA%20AQQ-20.pdf", note: "A free sample of the art-quilt journal; the rest is subscription." },
      { name: "Quiltbound podcast: quilt history and community", url: "https://quiltbound.com/blogs/podcast/quilt-history-community-and-how-quilters-have-always-learned-together-with-emily-of-patchwork-revival", note: "How quilters have always learned together, from signature quilts to social media." },
      { name: "Springfield Quilts: tips and teacher links", url: "https://springfieldquilts.com/tips-and-tricks", note: "Old-school link page to the video teachers: Missouri Star, Jordan Fabrics, Angela Walters, Leah Day, Bonnie Hunter's Quiltville, The Quilt Show." },
    ],
  },
  {
    title: "Industry, tools, and software",
    intro: "The companies behind the fabric, batting, thread, and design software.",
    entries: [
      { name: "Electric Quilt EQ8", url: "https://electricquilt.com/landing-pages/eq8/", note: "Paid quilt-design software since 1991; thousands of blocks and fabrics. The commercial counterpart to this site's simulator." },
      { name: "AccuQuilt: barn quilt facts", url: "https://www.accuquilt.com/barnquilt-facts", note: "Die-cutting company, and a useful barn-quilt primer." },
      { name: "Missouri Star: quilting for a cause", url: "https://www.missouriquiltco.com/blogs/missouri-star-blog/give-love-quilting-for-a-cause-together-we-can-change-the-world-one-stitch-at-a-time", note: "A major quilt shop's charity roundup — action-oriented linking done well." },
    ],
  },
];

export default function Archive() {
  return (<>
    <h1>The quilting archive: a nexus</h1>
    <p className="lede">McQuilter aims to be the most comprehensive archive of quilting history we can build — our own <Link href="/history">history timeline</Link>, <Link href="/quilts">block catalogue</Link>, and <Link href="/simulator">simulator</Link>, linked outward to everything else on the internet that quilting has built: museums, archives, guilds, shows, communities, and public images you can legally use.</p>
    <div className="callout"><strong>How this page is kept honest:</strong> every link below was found and checked on 21 Dec 2026. Where sources disagree on a count, no count is published. Where a story is folklore, it says so. Dead ends are recorded, not silently deleted — see Houston, below. Found a broken link or a missing resource? That is exactly the kind of correction an archive wants.</div>
    {GROUPS.map((g) => (
      <section key={g.title}>
        <h2>{g.title}</h2>
        <p className="muted">{g.intro}</p>
        <div className="grid">{g.entries.map((e) => (
          <div className="card" key={e.url}>
            <h3><a href={e.url} target="_blank" rel="noopener noreferrer">{e.name}</a></h3>
            <p>{e.note}</p>
          </div>))}
        </div>
      </section>
    ))}

    <h2>Public images, hosted here</h2>
    <p className="muted">Eight historic quilt images this archive hosts itself — downloaded from Wikimedia Commons on 21 Dec 2026, each public domain, CC0, or CC BY with credit. No hotlinking: if a museum server goes down, the archive still shows the quilt. Full-size originals and licence details are on each source page.</p>
    <div className="grid">{ARCHIVE_IMAGES.map((im) => (
      <figure className="card" key={im.title} style={{ margin: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={im.src} alt={im.title} style={{ width: "100%", height: "auto", borderRadius: 8 }} loading="lazy" />
        <figcaption>
          <strong>{im.title}</strong>
          <p>{im.note}</p>
          <p className="muted">{im.licence}{im.credit ? ` · ${im.credit}` : ""} · <a href={im.source} target="_blank" rel="noopener noreferrer">Source and licence</a></p>
        </figcaption>
      </figure>))}
    </div>
    <h2>Start here, then go outward</h2>
    <p>New to quilting history? Read the <Link href="/history">timeline</Link>, try a block in the <Link href="/simulator">simulator</Link>, then follow one museum link above and look at a real quilt made before you were born. That loop — story, making, looking — is the whole archive in miniature.</p>
  </>);
}

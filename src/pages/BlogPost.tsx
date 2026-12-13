import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Clock,
  Calendar,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Share2,
  ShieldAlert,
  Bookmark,
  Check,
  ExternalLink,
  BookOpen,
  TableProperties,
  ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BLOG_POSTS, BlogPost as BlogPostType } from "@/data/blogPosts";
import { renderFormattedText } from "@/lib/richText";
import { JsonLd, articleSchema, breadcrumbSchema } from "@/lib/structuredData";
import { formatBlogDate } from "./Blogs";
import { toast } from "sonner";

/** Keeps the <meta name="description"> within Google's ~155 character limit. */
const trimMetaDescription = (text: string, max = 155): string => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\u2014-]$/, "")}\u2026`;
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [copiedLink, setCopiedLink] = useState(false);

  const currentPost = useMemo(() => {
    if (!slug) return null;
    return BLOG_POSTS.find((p) => p.slug === slug) || null;
  }, [slug]);

  const relatedPosts = useMemo(() => {
    if (!currentPost) return [];
    const sameCategory = BLOG_POSTS.filter(
      (p) => p.slug !== currentPost.slug && p.category === currentPost.category
    );
    const others = BLOG_POSTS.filter(
      (p) => p.slug !== currentPost.slug && p.category !== currentPost.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [currentPost]);

  const handleShare = (post: BlogPostType) => {
    const url = `${window.location.origin}/blog/${post.slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast.success("Article link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // 404 - post not found (explicitly noindex so crawlers never treat it as content)
  if (!currentPost) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 px-4 sm:px-6">
        <Helmet>
          <title>Article Not Found | Tagyfy Pro</title>
          <meta
            name="description"
            content="The requested blog article could not be found."
          />
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="max-w-4xl mx-auto text-center space-y-6 pt-20">
          <h1 className="text-3xl font-black text-foreground">Article Not Found</h1>
          <p className="text-muted-foreground">
            The blog post you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <Button
            variant="outline"
            onClick={() => navigate("/blogs")}
            className="rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Articles
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 sm:px-6">
      <Helmet>
        <title>{currentPost.title} | Tagyfy Pro Blog</title>
        <meta name="description" content={trimMetaDescription(currentPost.summary)} />
        <meta property="og:title" content={currentPost.title} />
        <meta property="og:description" content={currentPost.summary} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://tagyfy.com/blog/${currentPost.slug}`} />
        <meta name="twitter:title" content={currentPost.title} />
        <meta name="twitter:description" content={currentPost.summary} />
      </Helmet>

      <JsonLd
        data={[
          articleSchema(currentPost),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/blogs" },
            { name: currentPost.title, path: `/blog/${currentPost.slug}` },
          ]),
        ]}
      />

      <div className="max-w-6xl mx-auto">
        <article className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-3 duration-300">
          {/* Back button & Share */}
          <div className="flex items-center justify-between gap-4 mb-8 pt-4">
            <Link to="/blogs">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-muted-foreground hover:text-foreground rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to All Articles</span>
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleShare(currentPost)}
              className="gap-2 rounded-xl border-border/80 text-xs"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copiedLink ? "Link Copied" : "Share Guide"}</span>
            </Button>
          </div>

          {/* Article Header Card */}
          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-border/80 mb-10 shadow-2xl relative overflow-hidden">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <Badge
                variant="secondary"
                className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1 text-xs"
              >
                {currentPost.category}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {currentPost.readTime}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <time dateTime={currentPost.publishDate}>
                  {formatBlogDate(currentPost.publishDate)}
                </time>
                {currentPost.updatedDate && currentPost.updatedDate !== currentPost.publishDate && (
                  <span> · Updated {formatBlogDate(currentPost.updatedDate)}</span>
                )}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-foreground tracking-tight mb-4 leading-tight">
              {currentPost.title}
            </h1>

            <p className="text-base sm:text-lg text-secondary leading-relaxed font-medium mb-6">
              {currentPost.subtitle}
            </p>

            {/* Author Strip */}
            <div className="flex items-center gap-3 pt-6 border-t border-border/50">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center text-xs font-black text-primary tracking-wider">
                {currentPost.author.avatar}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">
                  Written by {currentPost.author.name}
                </p>
                <p className="text-xs text-muted-foreground">{currentPost.author.role}</p>
              </div>
            </div>
          </div>

          {/* Article Intro Excerpt */}
          <div className="bg-muted/20 border-l-4 border-primary rounded-r-2xl p-5 sm:p-6 mb-10 text-sm sm:text-base leading-relaxed text-foreground font-medium space-y-3 shadow-inner">
            {currentPost.content.intro.split("\n\n").map((para, idx) => (
              <p key={idx}>{renderFormattedText(para)}</p>
            ))}
          </div>

          {/* Article Sections */}
          <div className="space-y-12 mb-14">
            {currentPost.content.sections.map((section, idx) => (
              <div key={idx} className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-start gap-3">
                  <span className="text-primary opacity-80">{idx + 1}.</span>
                  <span>
                    {section.heading
                      .replace(/^\d+\.\s*/, "")
                      .replace(/^Truth #\d+:\s*/, "")
                      .replace(/^Mistake #\d+:\s*/, "")}
                  </span>
                </h2>

                {section.subheading && (
                  <p className="text-sm sm:text-base font-semibold text-primary/90">
                    {renderFormattedText(section.subheading)}
                  </p>
                )}

                <div className="space-y-3 text-sm sm:text-base text-secondary leading-relaxed">
                  {section.body.map((paragraph, pIdx) => {
                    if (paragraph.startsWith("### ")) {
                      return (
                        <h3
                          key={pIdx}
                          className="text-base sm:text-lg font-bold text-foreground pt-3 text-primary"
                        >
                          {renderFormattedText(paragraph.replace(/^###\s*/, ""))}
                        </h3>
                      );
                    }
                    if (paragraph.startsWith("• ") || paragraph.startsWith("- ")) {
                      return (
                        <div
                          key={pIdx}
                          className="flex items-start gap-2.5 pl-2 text-foreground/90 font-medium"
                        >
                          <span className="text-primary font-bold">•</span>
                          <span>{renderFormattedText(paragraph.replace(/^[•-]\s*/, ""))}</span>
                        </div>
                      );
                    }
                    if (
                      paragraph.startsWith('"') &&
                      paragraph.endsWith('"') &&
                      paragraph.length < 160
                    ) {
                      return (
                        <div
                          key={pIdx}
                          className="p-3 bg-muted/40 rounded-xl border border-border/50 font-mono text-xs text-foreground/90 my-2"
                        >
                          {paragraph}
                        </div>
                      );
                    }
                    return <p key={pIdx}>{renderFormattedText(paragraph)}</p>;
                  })}
                </div>

                {/* Structured Reference Table */}
                {section.table && (
                  <div className="rounded-2xl border border-border/80 bg-card/60 overflow-hidden shadow-sm">
                    {section.table.caption && (
                      <div className="px-4 sm:px-5 py-3 border-b border-border/70 bg-muted/30 text-xs font-bold uppercase tracking-wider text-primary">
                        {section.table.caption}
                      </div>
                    )}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-border/70 bg-muted/20">
                            {section.table.headers.map((header, hIdx) => (
                              <th
                                key={hIdx}
                                scope="col"
                                className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-muted/15 transition-colors">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 align-top leading-relaxed ${
                                    cIdx === 0 ? "font-semibold text-foreground" : "text-secondary"
                                  }`}
                                >
                                  {renderFormattedText(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Technical Packet / CSV / Schema Code Block */}
                {section.codeBlock && (
                  <div className="rounded-2xl border border-border/80 bg-muted/30 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-border/60 bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      {section.codeBlock.label}
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs font-mono text-foreground/90 leading-relaxed">
                      <code>{section.codeBlock.code}</code>
                    </pre>
                  </div>
                )}

                {/* Key Takeaways list if provided */}
                {section.keyTakeaways && section.keyTakeaways.length > 0 && (
                  <div className="rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-5 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      Key Takeaways
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-secondary">
                      {section.keyTakeaways.map((item, kIdx) => (
                        <li key={kIdx} className="flex items-start gap-2">
                          <span className="text-primary font-bold">✓</span>
                          <span>{renderFormattedText(item)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Warning Callout Box */}
                {section.warning && (
                  <div className="rounded-2xl bg-destructive/10 border border-destructive/25 p-4 sm:p-5 flex items-start gap-3.5 text-xs sm:text-sm text-destructive">
                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-destructive" />
                    <div>
                      <strong className="font-bold block mb-0.5">
                        Compliance Note:
                      </strong>
                      <span className="text-destructive/90">
                        {renderFormattedText(section.warning)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Pro Tip Callout Box */}
                {section.tip && (
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 sm:p-5 flex items-start gap-3.5 text-xs sm:text-sm text-emerald-400">
                    <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
                    <div>
                      <strong className="font-bold block mb-0.5">Practitioner Tip:</strong>
                      <span className="text-emerald-300/90">
                        {renderFormattedText(section.tip)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Example Comparison Box */}
                {section.example && (
                  <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-4 shadow-sm">
                    <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Worked Example
                    </div>

                    {section.example.badTitle && (
                      <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs">
                        <span className="font-bold text-destructive flex items-center gap-1.5 mb-1">
                          ❌ Weak or Risky Title:
                        </span>
                        <p className="text-muted-foreground font-mono">
                          {section.example.badTitle}
                        </p>
                      </div>
                    )}

                    {section.example.goodTitle && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                        <span className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                          ✅ Clear Descriptive Title:
                        </span>
                        <p className="text-foreground font-mono font-medium">
                          {section.example.goodTitle}
                        </p>
                      </div>
                    )}

                    {section.example.badKeywords && (
                      <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs">
                        <span className="font-bold text-destructive flex items-center gap-1.5 mb-1">
                          ❌ Weak / Spammy Keywords:
                        </span>
                        <p className="text-muted-foreground font-mono">
                          {section.example.badKeywords.join(", ")}
                        </p>
                      </div>
                    )}

                    {section.example.goodKeywords && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                        <span className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                          ✅ Prioritized Relevant Keywords:
                        </span>
                        <p className="text-foreground font-mono font-medium">
                          {section.example.goodKeywords.join(", ")}
                        </p>
                      </div>
                    )}

                    {section.example.explanation && (
                      <p className="text-xs text-secondary italic">
                        💡 {renderFormattedText(section.example.explanation)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Article Conclusion */}
          {currentPost.content.conclusion && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/80 mb-10 space-y-3 shadow-sm bg-card/40">
              <h3 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-primary" />
                Summary
              </h3>
              {currentPost.content.conclusion.split("\n\n").map((cPara, cIdx) => (
                <p
                  key={cIdx}
                  className="text-sm sm:text-base text-secondary leading-relaxed font-medium"
                >
                  {renderFormattedText(cPara)}
                </p>
              ))}
            </div>
          )}

          {/* Actionable Checklist */}
          {currentPost.content.checklist && currentPost.content.checklist.length > 0 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-primary/30 mb-12 shadow-xl bg-primary/5">
              <h3 className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                Pre-Submission Review Checklist
              </h3>
              <p className="text-xs sm:text-sm text-secondary mb-5">
                Verify these items against the current marketplace specification before submitting:
              </p>

              <div className="space-y-2.5">
                {currentPost.content.checklist.map((item, cIdx) => (
                  <div
                    key={cIdx}
                    className="flex items-start gap-3 text-xs sm:text-sm text-foreground"
                  >
                    <div className="w-5 h-5 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 mt-0.5 text-primary text-xs font-bold">
                      ✓
                    </div>
                    <span className="leading-snug">{renderFormattedText(item)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Primary Sources & Official Documentation Referenced */}
          {currentPost.sources && currentPost.sources.length > 0 && (
            <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/80 mb-10 space-y-4">
              <h2 className="text-base sm:text-lg font-black text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Official Documentation &amp; Standards Referenced
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Marketplace specifications evolve independently. Verify current submission policies against the primary official sources below:
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {currentPost.sources.map((src, sIdx) => (
                  <li key={sIdx}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary/80 underline"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Related Guides */}
          {relatedPosts.length > 0 && (
            <section className="mb-10 space-y-4">
              <h2 className="text-lg sm:text-xl font-black text-foreground">
                Related contributor guides
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/blog/${rel.slug}`}
                    className="glass-panel rounded-2xl p-5 border border-border/80 hover:border-primary/50 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                        {rel.category}
                      </span>
                      <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors mt-1.5 mb-2 line-clamp-3">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-primary inline-flex items-center gap-1 pt-2">
                      Read guide <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Author + editorial transparency */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/80 mb-8">
            <h2 className="text-lg font-black text-foreground mb-4">About the author</h2>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center text-sm font-black text-primary tracking-wider shrink-0">
                {currentPost.author.avatar}
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-foreground">
                  {currentPost.author.name} — {currentPost.author.role}
                </p>
                <p className="text-xs sm:text-sm text-secondary leading-relaxed">
                  Salman Ahmad is a stock contributor, vector/logo designer, and developer of{" "}
                  <Link to="/about" className="text-primary underline hover:text-primary/80">
                    Tagyfy Pro
                  </Link>
                  . The examples and checklists here come from real contributor portfolios rather
                  than generic marketing copy. Where a rule is not published in a marketplace&apos;s
                  official documentation, it is framed as practical experience rather than stated as
                  an algorithm guarantee.
                </p>
                <p className="text-xs text-muted-foreground">
                  Spotted an error or an outdated rule in this article?{" "}
                  <Link to="/contact" className="text-primary underline hover:text-primary/80">
                    Tell us
                  </Link>{" "}
                  and we will correct it and update the revision date. See our{" "}
                  <Link
                    to="/editorial-policy"
                    className="text-primary underline hover:text-primary/80"
                  >
                    editorial standards
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Neutral Reference & Free Validation Resources */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/80 space-y-4">
            <h2 className="text-base sm:text-lg font-black text-foreground">
              Free reference tables &amp; browser validators
            </h2>
            <p className="text-xs sm:text-sm text-secondary leading-relaxed">
              Cross-check character caps, CSV column headers, and trademark rules directly in your browser with no account or API key required:
            </p>
            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              <Link
                to="/metadata-limits"
                className="rounded-2xl border border-border/70 bg-card/50 hover:border-primary/50 p-4 transition-colors space-y-1"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <TableProperties className="w-3.5 h-3.5" />
                  <span>6-Agency Limits Table</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Title caps, keyword ranges, BOM rules, and official CSV headers.
                </p>
              </Link>
              <Link
                to="/metadata-checker"
                className="rounded-2xl border border-border/70 bg-card/50 hover:border-primary/50 p-4 transition-colors space-y-1"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Metadata &amp; CSV Validator</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Audit titles, top-10 keywords, trademarks, and uploaded CSV files.
                </p>
              </Link>
              <Link
                to="/blogs"
                className="rounded-2xl border border-border/70 bg-card/50 hover:border-primary/50 p-4 transition-colors space-y-1"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>All Contributor Guides</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Browse all {BLOG_POSTS.length} practitioner guides on stock workflows.
                </p>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogPost;

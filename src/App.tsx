import { DavidSection } from "./components/DavidSection"

const questions = [
  { number: "01", name: "Confidence", question: "How might a confidence signal shape the way people interpret an answer?" },
  { number: "02", name: "Explanation", question: "Does showing the reasoning behind an answer invite scrutiny or create an illusion of certainty?" },
  { number: "03", name: "Verification", question: "When should an interface encourage the user to double-check before acting?" },
]

export default function App() {
  return <div className="site-shell">
    <header className="site-header">
      <a href="#home" className="wordmark" aria-label="David, back to top"><span className="wordmark-symbol">d<span>·</span></span><span>david<span className="wordmark-period">.</span></span></a>
      <span className="header-caption">HUMAN–AI INTERACTION / RESEARCH</span>
      <a className="portfolio-link" href="https://www.farahzainab.com/" target="_blank" rel="noreferrer">Farah's portfolio <span aria-hidden="true">↗</span></a>
    </header>
    <main id="home">
      <section className="intro-section" aria-labelledby="page-title">
        <div className="intro-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> A HUMAN–AI TRUST STUDY <span className="line"/></div>
          <h1 id="page-title">What makes an AI<br/><em>answer believable?</em></h1>
          <p>David is an interactive demonstration of research into trust calibration in conversational AI. Explore how confidence cues, explanations, and verification prompts can influence how people evaluate an AI-generated answer.</p>
          <a className="start-link" href="#experience">Explore the prototype <span>↘</span></a>
          <div className="intro-index"><span>INTERACTIVE RESEARCH EXPERIENCE</span><span>DESIGNED BY FARAH ZAINAB</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-center"><div className="hero-d">d<span>.</span></div></div><div className="orbit-tag orbit-tag-a">confidence?</div><div className="orbit-tag orbit-tag-b">verify.</div><div className="orbit-tag orbit-tag-c">why?</div></div>
      </section>
      <div className="marquee-strip"><span>UNCERTAINTY</span><b>✳</b><span>EXPLAINABILITY</span><b>✳</b><span>VERIFICATION</span><b>✳</b><span>HUMAN JUDGMENT</span></div>
      <section id="experience" className="experience-section" aria-labelledby="experience-title">
        <div className="section-label"><span>01 / THE INTERFACE</span><span>EXPLORE THE INTERACTION ↗</span></div>
        <div className="experience-head"><div><div className="eyebrow">A CONVERSATION WITH CONTEXT</div><h2 id="experience-title">Ask David.<br/><em>Question the certainty.</em></h2></div><p>Choose a research scenario to see a prepared response, confidence level, explanation, and potential verification warning. Compare how the design signals change across contexts.</p></div>
        <div className="demo-frame"><div className="demo-frame-head"><span><i/> INTERACTIVE DEMONSTRATION</span><span>PREPARED SCENARIOS · NO LIVE AI INFERENCE</span></div><DavidSection compact/></div>
        <p className="demo-clarification">The example answers and confidence percentages are scripted interface content for demonstrating trust cues. They are not calibrated statistical probabilities or live model results. Free-text prompts outside the prepared scenarios receive a boundary message.</p>
      </section>
      <section className="research-section" id="research-notes" aria-labelledby="research-title">
        <div className="section-label"><span>02 / THE RESEARCH</span><span>DESIGN QUESTIONS</span></div>
        <div className="research-title-row"><div><div className="eyebrow">RESEARCH INTO AI TRUST</div><h2 id="research-title">Trust shouldn't be<br/><em>a default setting.</em></h2></div><p>The design explores how conversational interfaces can support informed judgment, not just make AI answers feel persuasive.</p></div>
        <div className="question-grid">{questions.map(item=><article className="question-card" key={item.number}><span className="card-index">{item.number} / {item.name}</span><h3>{item.question}</h3><span className="card-star">✳</span></article>)}</div>
        <div className="research-context"><div><span className="eyebrow">ABOUT THIS WORK</span><h3>Designing Trust Calibration in Conversational AI</h3></div><p>David translates a research investigation into an interactive design demonstration. Its purpose is to make uncertainty, explanations, and opportunities to verify visible in a conversation. This public version is a demonstration of the interface, not a running language model or a reproduction of research participant data.</p></div>
      </section>
      <footer className="footer"><div className="footer-brand">david<span>.</span></div><p>Exploring trust, one answer at a time.</p><div className="footer-row"><span>RESEARCH & INTERFACE DESIGN · FARAH ZAINAB</span><a href="https://www.farahzainab.com/" target="_blank" rel="noreferrer">Back to portfolio ↗</a></div></footer>
    </main>
  </div>
}

import { useState, useEffect, useRef } from 'react'
import {
  Crown,
  Shield,
  Users,
  Flame,
  MessageCircle,
  Calendar,
  Trophy,
  Zap,
  Heart,
  Star,
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  Sparkles,
  Target,
  Handshake,
  GraduationCap,
} from 'lucide-react'

/* ============================================
   INTERSECTION OBSERVER HOOK
   ============================================ */
function useInView(options = {}) {
  const ref = useRef(null)
  const [isInView, setIsInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.1, ...options })

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, isInView]
}

/* ============================================
   ANIMATED COUNTER
   ============================================ */
function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0)
  const [ref, isInView] = useInView()

  useEffect(() => {
    if (!isInView) return
    let startTime = null
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * end))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [isInView, end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

/* ============================================
   NAVBAR
   ============================================ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const links = [
    { label: 'About', href: '#about' },
    { label: 'Values', href: '#values' },
    { label: 'Community', href: '#community' },
    { label: 'Events', href: '#events' },
  ]

  return (
    <nav
      id="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass-strong shadow-2xl shadow-brand-950/50 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#hero" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
          </div>
          <span className="font-[family-name:var(--font-display)] font-bold text-xl text-white tracking-tight">
            Brethren <span className="gradient-text">HQ</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-300"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#join"
            className="ml-4 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-purple-600 rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/25 hover:scale-105"
          >
            Join Us
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-white transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-500 ${
          mobileOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-6 pb-6 pt-2 space-y-1 glass-strong mt-2 mx-6 sm:mx-8 rounded-2xl">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#join"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-purple-600 rounded-xl text-center mt-2"
          >
            Join Us
          </a>
        </div>
      </div>
    </nav>
  )
}

/* ============================================
   HERO SECTION
   ============================================ */
function Hero() {
  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden px-2">
      {/* Background Effects */}
      <div className="absolute inset-0">
        {/* Main gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-brand-600/20 rounded-full blur-[128px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[128px] animate-pulse-glow delay-200" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-[100px]" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1.5 h-1.5 bg-brand-400/30 rounded-full animate-float"
            style={{
              top: `${15 + i * 15}%`,
              left: `${10 + i * 16}%`,
              animationDelay: `${i * 0.8}s`,
              animationDuration: `${5 + i * 1.5}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8 lg:px-16 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-500/20 text-brand-300 text-sm font-medium mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" />
          <span>Welcome to the Brotherhood</span>
          <Sparkles className="w-4 h-4" />
        </div>

        {/* Main Heading */}
        <h1 className="font-[family-name:var(--font-display)] text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] mb-6 animate-slide-up">
          <span className="text-white">Where</span>
          <br />
          <span className="gradient-text">Brothers</span>
          <br />
          <span className="text-white">Unite</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up delay-200" style={{ opacity: 0 }}>
          A brotherhood built on trust, loyalty, and shared purpose.
          This is more than a group — it's a <span className="text-brand-300 font-medium">movement</span>.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up delay-400" style={{ opacity: 0 }}>
          <a
            href="#about"
            className="group px-8 py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/25 hover:scale-105 flex items-center gap-2"
          >
            Explore
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="#values"
            className="px-8 py-4 glass text-white font-semibold rounded-2xl hover:bg-white/10 transition-all duration-300 border border-white/10 hover:border-white/20"
          >
            Our Values
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-in delay-700" style={{ opacity: 0 }}>
          <span className="text-xs text-slate-500 uppercase tracking-widest">Scroll</span>
          <ChevronDown className="w-5 h-5 text-slate-500 animate-bounce" />
        </div>
      </div>
    </section>
  )
}

/* ============================================
   STATS BAR
   ============================================ */
function StatsBar() {
  const [ref, isInView] = useInView()

  const stats = [
    { value: 50, suffix: '+', label: 'Active Brothers' },
    { value: 100, suffix: '+', label: 'Events Held' },
    { value: 3, suffix: '+', label: 'Years Strong' },
    { value: 24, suffix: '/7', label: 'Brotherhood' },
  ]

  return (
    <section ref={ref} className="relative py-12 md:py-16 border-y border-white/5">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 ${isInView ? 'stagger-children' : ''}`}>
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-bold gradient-text mb-1">
                <AnimatedCounter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   ABOUT SECTION
   ============================================ */
function About() {
  const [ref, isInView] = useInView()

  return (
    <section id="about" className="relative py-24 md:py-32 overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-600/8 rounded-full blur-[120px]" />

      <div ref={ref} className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left — Text */}
          <div className={`${isInView ? 'animate-slide-in-left' : 'opacity-0'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Shield className="w-3.5 h-3.5" />
              About Us
            </div>

            <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Built on <span className="gradient-text">Brotherhood</span>,
              <br />
              Fueled by Purpose
            </h2>

            <p className="text-slate-400 text-lg leading-relaxed mb-6">
              Brethren HQ isn't just a name — it's a commitment. We're a tight-knit community
              of brothers who show up for each other, push each other to grow, and celebrate
              every win together.
            </p>

            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Whether it's career moves, fitness goals, creative pursuits, or just having someone
              to talk to — the brethren have your back. <span className="text-brand-300">Always.</span>
            </p>

            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {['🧔🏾', '👨🏽', '👦🏿', '🧑🏾', '👨🏼'].map((emoji, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-600 to-purple-600 border-2 border-surface-900 flex items-center justify-center text-lg"
                  >
                    {emoji}
                  </div>
                ))}
              </div>
              <span className="text-sm text-slate-400">
                Join <span className="text-brand-300 font-semibold">50+</span> brothers
              </span>
            </div>
          </div>

          {/* Right — Visual Card */}
          <div className={`${isInView ? 'animate-slide-up delay-300' : 'opacity-0'}`} style={!isInView ? {opacity:0} : {}}>
            <div className="relative overflow-hidden rounded-3xl">
              {/* Main card */}
              <div className="glass rounded-3xl p-6 sm:p-8 md:p-10 glow-brand">
                <div className="space-y-6">
                  {[
                    { icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10', text: 'Genuine connections, not just networking' },
                    { icon: Shield, color: 'text-brand-400', bg: 'bg-brand-500/10', text: 'A safe space to be real and grow' },
                    { icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10', text: 'Accountability that actually works' },
                    { icon: Trophy, color: 'text-emerald-400', bg: 'bg-emerald-500/10', text: 'We celebrate every single win' },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all duration-300 group cursor-default"
                    >
                      <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                        <item.icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <span className="text-slate-300 font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating accent */}
              <div className="absolute top-2 right-2 w-20 h-20 bg-gradient-to-br from-brand-500 to-purple-500 rounded-2xl rotate-12 opacity-20 blur-sm" />
              <div className="absolute bottom-2 left-2 w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl -rotate-12 opacity-20 blur-sm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================
   VALUES SECTION
   ============================================ */
function Values() {
  const [ref, isInView] = useInView()

  const values = [
    {
      icon: Handshake,
      title: 'Loyalty',
      description: 'We ride for our brothers. Through the highs and the lows, we stay solid.',
      gradient: 'from-blue-500 to-cyan-500',
      glow: 'group-hover:shadow-blue-500/20',
    },
    {
      icon: Shield,
      title: 'Integrity',
      description: 'We keep it 100. Our word is our bond, and actions speak louder than everything.',
      gradient: 'from-brand-500 to-violet-500',
      glow: 'group-hover:shadow-brand-500/20',
    },
    {
      icon: Target,
      title: 'Growth',
      description: 'We push each other to level up. No comfort zones, only new heights.',
      gradient: 'from-emerald-500 to-teal-500',
      glow: 'group-hover:shadow-emerald-500/20',
    },
    {
      icon: Heart,
      title: 'Empathy',
      description: 'We listen, we understand, we support. Real brotherhood means real care.',
      gradient: 'from-rose-500 to-pink-500',
      glow: 'group-hover:shadow-rose-500/20',
    },
    {
      icon: Flame,
      title: 'Passion',
      description: 'Whatever we do, we bring fire. Half measures aren\'t in our vocabulary.',
      gradient: 'from-amber-500 to-orange-500',
      glow: 'group-hover:shadow-amber-500/20',
    },
    {
      icon: GraduationCap,
      title: 'Wisdom',
      description: 'We learn from each other and from life. Every experience is a lesson.',
      gradient: 'from-purple-500 to-fuchsia-500',
      glow: 'group-hover:shadow-purple-500/20',
    },
  ]

  return (
    <section id="values" className="relative py-24 md:py-32">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-950/30 to-transparent" />

      <div ref={ref} className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Star className="w-3.5 h-3.5" />
            Our Values
          </div>

          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
            What We <span className="gradient-text">Stand For</span>
          </h2>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            These aren't just words on a screen. These are the principles we live by,
            the standards we hold each other to.
          </p>
        </div>

        {/* Values Grid */}
        <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-6 ${isInView ? 'stagger-children' : ''}`}>
          {values.map((value, i) => (
            <div
              key={i}
              className="group glass rounded-2xl p-7 card-hover cursor-default"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <value.icon className="w-6 h-6 text-white" />
              </div>

              <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white mb-3">
                {value.title}
              </h3>

              <p className="text-slate-400 leading-relaxed text-sm">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   COMMUNITY SECTION
   ============================================ */
function Community() {
  const [ref, isInView] = useInView()

  const features = [
    {
      icon: MessageCircle,
      title: 'Group Chats',
      description: 'Active conversations across topics — from business to banter.',
      color: 'text-blue-400',
    },
    {
      icon: Calendar,
      title: 'Regular Meetups',
      description: 'From game nights to goal-setting sessions. We link up regularly.',
      color: 'text-emerald-400',
    },
    {
      icon: Trophy,
      title: 'Challenges',
      description: 'Monthly challenges that push us beyond our limits. Together.',
      color: 'text-amber-400',
    },
    {
      icon: Zap,
      title: 'Skill Sharing',
      description: 'Everyone brings something to the table. We teach, we learn, we grow.',
      color: 'text-purple-400',
    },
  ]

  return (
    <section id="community" className="relative py-24 md:py-32 overflow-hidden">
      {/* Background accent */}
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[400px] bg-purple-600/8 rounded-full blur-[120px]" />

      <div ref={ref} className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — Feature Cards */}
          <div className={`grid sm:grid-cols-2 gap-5 ${isInView ? 'stagger-children' : ''}`}>
            {features.map((feature, i) => (
              <div key={i} className="glass rounded-2xl p-6 card-hover cursor-default">
                <feature.icon className={`w-8 h-8 ${feature.color} mb-4`} />
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Right — Text */}
          <div className={`${isInView ? 'animate-slide-up delay-300' : 'opacity-0'}`} style={!isInView ? {opacity:0} : {}}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Users className="w-3.5 h-3.5" />
              Community
            </div>

            <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              More Than a <span className="gradient-text">Group Chat</span>
            </h2>

            <p className="text-slate-400 text-lg leading-relaxed mb-6">
              We've built an ecosystem where brotherhood thrives. From structured events
              to spontaneous hangs, there's always something happening at Brethren HQ.
            </p>

            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              This is where <span className="text-purple-300 font-medium">real connections</span> are
              made. Not followers, not contacts — <span className="text-purple-300 font-medium">brothers</span>.
            </p>

            {/* Mini testimonial */}
            <div className="glass rounded-2xl p-6 border-l-4 border-brand-500">
              <p className="text-slate-300 italic mb-3">
                "The brethren changed my life. Having a circle that genuinely wants to see
                you win is priceless."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-sm">
                  🧔🏾
                </div>
                <span className="text-sm text-slate-500">— A Brother</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================
   EVENTS SECTION
   ============================================ */
function Events() {
  const [ref, isInView] = useInView()

  const events = [
    {
      title: 'Monthly Game Night',
      date: 'Every Last Friday',
      description: 'Board games, console tournaments, and plenty of banter. May the best brother win.',
      icon: '🎮',
      tag: 'Recurring',
      tagColor: 'bg-emerald-500/10 text-emerald-400',
    },
    {
      title: 'Goal Setting Session',
      date: 'First Monday of the Month',
      description: 'Set goals, track progress, and hold each other accountable. No excuses.',
      icon: '🎯',
      tag: 'Monthly',
      tagColor: 'bg-blue-500/10 text-blue-400',
    },
    {
      title: 'Annual Brotherhood Summit',
      date: 'Coming Soon',
      description: 'The big one. A full weekend of bonding, workshops, and unforgettable memories.',
      icon: '🏔️',
      tag: 'Annual',
      tagColor: 'bg-purple-500/10 text-purple-400',
    },
  ]

  return (
    <section id="events" className="relative py-24 md:py-32">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-surface-800/50 to-transparent" />

      <div ref={ref} className="relative max-w-5xl mx-auto px-6 sm:px-8 lg:px-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Calendar className="w-3.5 h-3.5" />
            Events
          </div>

          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
            What's <span className="gradient-text-warm">Happening</span>
          </h2>

          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            We don't just talk — we move. Here's what's coming up.
          </p>
        </div>

        {/* Events List */}
        <div className={`space-y-6 ${isInView ? 'stagger-children' : ''}`}>
          {events.map((event, i) => (
            <div
              key={i}
              className="glass rounded-2xl p-6 md:p-8 card-hover cursor-default group"
            >
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="text-4xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                  {event.icon}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                      {event.title}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${event.tagColor}`}>
                      {event.tag}
                    </span>
                  </div>
                  <p className="text-brand-300 text-sm font-medium mb-2">{event.date}</p>
                  <p className="text-slate-400 leading-relaxed">{event.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   CTA / JOIN SECTION
   ============================================ */
function JoinCTA() {
  const [ref, isInView] = useInView()

  return (
    <section id="join" className="relative py-24 md:py-32 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-brand-600/15 rounded-full blur-[150px]" />
      </div>

      <div ref={ref} className="relative max-w-4xl mx-auto px-6 sm:px-8 lg:px-16 text-center">
        <div className={`${isInView ? 'animate-slide-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-purple-600 mb-8 glow-brand-strong">
            <Users className="w-9 h-9 text-white" />
          </div>

          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            Ready to Join the
            <br />
            <span className="gradient-text">Brotherhood?</span>
          </h2>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            If you're about loyalty, growth, and genuine connection — you might just
            be one of us. Reach out and let's link up.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="mailto:brethren@hq.com"
              className="group px-10 py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-bold text-lg rounded-2xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/30 hover:scale-105 flex items-center gap-3"
            >
              <MessageCircle className="w-5 h-5" />
              Get In Touch
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-12 text-slate-500 text-sm">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Invite Only</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              <span>Genuine Community</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Active & Growing</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================
   FOOTER
   ============================================ */
function Footer() {
  return (
    <footer className="relative border-t border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Crown className="w-4 h-4 text-white" />
            </div>
            <span className="font-[family-name:var(--font-display)] font-bold text-white">
              Brethren <span className="gradient-text">HQ</span>
            </span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#values" className="hover:text-white transition-colors">Values</a>
            <a href="#community" className="hover:text-white transition-colors">Community</a>
            <a href="#events" className="hover:text-white transition-colors">Events</a>
          </div>

          {/* Copyright */}
          <p className="text-sm text-slate-600">
            © {new Date().getFullYear()} Brethren HQ. All rights reserved.
          </p>
        </div>

        {/* Bottom tagline */}
        <div className="text-center mt-8">
          <p className="text-xs text-slate-700">
            Built with <span className="text-rose-500">♥</span> by the Brotherhood
          </p>
        </div>
      </div>
    </footer>
  )
}

/* ============================================
   MAIN APP
   ============================================ */
export default function App() {
  return (
    <div className="min-h-screen bg-surface-900 noise-overlay">
      <Navbar />
      <Hero />
      <StatsBar />
      <About />
      <Values />
      <Community />
      <Events />
      <JoinCTA />
      <Footer />
    </div>
  )
}

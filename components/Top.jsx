import Link from 'next/link'
export default function Top(){return(<nav className="top"><a href="/" className="logo">The Soul of Thar</a><div><Link href="/book">Book a stay</Link><Link href="/pay">Make a payment</Link><a href="/#plan">Contact</a></div></nav>)}

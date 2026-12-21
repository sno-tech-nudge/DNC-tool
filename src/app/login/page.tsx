import { Montserrat } from 'next/font/google';
import bg from './login-bg.webp';
import logo from './prize-logo.webp';
import { LoginForm } from './LoginForm';

// the challenge page on thenudge.org sets everything in Montserrat; only the sign-in screen uses it
const montserrat = Montserrat({ subsets: ['latin'], weight: ['300', '400', '600', '700'], display: 'swap' });

export default function LoginPage() {
  return (
    <div className={`login-hero ${montserrat.className}`}>
      <div className="login-photo" style={{ backgroundImage: `url(${bg.src})` }} aria-hidden="true" />
      <div className="login-shade" aria-hidden="true" />

      <div className="login-content">
        <img className="dp-logo" src={logo.src} alt="The/Nudge Prize" width={logo.width} height={logo.height} />

        <div className="dp-headline">
          <span className="dp-big">Digital</span>
          <span className="dp-big">Naukri</span>
          <span className="dp-mid">Challenge</span>
        </div>

        <p className="dp-tagline">Homemakers as Nation Builders</p>

        <div className="login-card">
          <h1>welcome <span className="light">back</span></h1>
          <p className="small muted">sign in with your email and password.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

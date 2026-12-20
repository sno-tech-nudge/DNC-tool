import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <div className="login-plain">
      <div className="login-card">
        <h1>DNC tool</h1>
        <p className="small muted">sign in with your email and password.</p>
        <LoginForm />
      </div>
    </div>
  );
}

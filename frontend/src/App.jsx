import React from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import { Header, Footer } from './components/Layout';
import Login from './pages/Login';
import Products from './pages/Products';
import Reviews from './pages/Reviews';
import Profile from './pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Switch>
          <Route exact path="/" component={Products} />
          <Route path="/reviews" component={Reviews} />
          <Route path="/login" component={Login} />
          <Route path="/profile" component={Profile} />
        </Switch>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

import React, { createContext, useCallback, useContext, useState } from 'react';
import { PROGRAMS } from '@akademi/shared/data';
import { CheckoutDrawer } from '../components/CheckoutDrawer.jsx';

const CheckoutContext = createContext({
  openCheckout: () => {},
  closeCheckout: () => {}
});

export function CheckoutProvider({ children }) {
  const [program, setProgram] = useState(null);

  const openCheckout = useCallback(programOrSlug => {
    let resolved = typeof programOrSlug === 'object' && programOrSlug ? programOrSlug : null;
    if (!resolved) {
      resolved = PROGRAMS.find(p => p.slug === programOrSlug || p.id === programOrSlug) || PROGRAMS[0];
    }
    setProgram(resolved);
  }, []);

  const closeCheckout = useCallback(() => {
    setProgram(null);
  }, []);

  return (
    <CheckoutContext.Provider value={{ openCheckout, closeCheckout }}>
      {children}
      <CheckoutDrawer program={program} onClose={closeCheckout} />
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  return useContext(CheckoutContext);
}

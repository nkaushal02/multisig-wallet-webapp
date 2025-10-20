import { render } from '@testing-library/react';
import App from './App';

test('App renders without crashing (smoke test)', () => {
  const { container } = render(<App />);
  expect(container).toBeTruthy();
});

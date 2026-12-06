/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/services/sync/syncService', () => ({
  hydrateFromDisk: jest.fn(() => Promise.resolve()),
  setupBackgroundSync: jest.fn(() => jest.fn()),
  syncAll: jest.fn(() => Promise.resolve()),
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });
});
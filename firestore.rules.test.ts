import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules enforces default deny and rules_version 2', () => {
  assert.ok(rulesContent.includes("rules_version = '2';"));
  assert.ok(rulesContent.includes('match /{document=**}'));
  assert.ok(rulesContent.includes('allow read, write: if false;'));
});

test('firestore.rules enforces email_verified on admin and write gates', () => {
  assert.ok(rulesContent.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesContent.includes("request.auth.token.email == 'dnshow53@gmail.com'"));
});

test('firestore.rules validates all 7 required collections with schema helpers', () => {
  const collections = [
    'users/{userId}',
    'products/{productId}',
    'orders/{orderId}',
    'payments/{paymentId}',
    'coupons/{couponId}',
    'website_settings/{settingId}',
    'notifications/{notificationId}',
  ];
  for (const col of collections) {
    assert.ok(rulesContent.includes(`match /${col}`), `Missing match block for ${col}`);
  }

  const validators = [
    'isValidUser',
    'isValidProduct',
    'isValidOrder',
    'isValidPayment',
    'isValidCoupon',
    'isValidWebsiteSettings',
    'isValidNotification',
  ];
  for (const fn of validators) {
    assert.ok(rulesContent.includes(fn), `Missing validator ${fn}`);
  }
});

test('firestore.rules prevents self-privilege escalation and client timestamp forgery', () => {
  assert.ok(rulesContent.includes("incoming().role == 'customer'"));
  assert.ok(rulesContent.includes('incoming().role == existing().role'));
  assert.ok(rulesContent.includes('incoming().isBlocked == existing().isBlocked'));
  assert.ok(rulesContent.includes('incoming().createdAt == request.time'));
  assert.ok(rulesContent.includes('incoming().updatedAt == request.time'));
  assert.ok(rulesContent.includes("incoming().status == 'Pending'"));
  assert.ok(rulesContent.includes("incoming().status == 'pending'"));
});

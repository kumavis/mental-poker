# Mental Poker

Hosted at https://kumavis.github.io/mental-poker/

## About

This is a companion interactive tool to the paper ["Mental Poker" by Shamir, Rivest, and Adleman (1981)](https://people.csail.mit.edu/rivest/pubs/SRA81.pdf). The app demonstrates the core cryptographic principles of Mental Poker using commutative encryption with modular exponentiation.

**Mental Poker** allows two or more players to play poker remotely while ensuring:
- No trusted third party is needed
- Cards can be shuffled and dealt securely
- Each player's hand remains secret until revealed
- Neither player can cheat

This notebook lets you explore how commutative encryption enables multiple parties to encrypt and decrypt messages in any order while arriving at the same result.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

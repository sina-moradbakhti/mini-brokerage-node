# 📦 Mini Brokerage System (NestJS + Prisma + RabbitMQ + Redis)

## 🧠 Overview

This project is a mini brokerage backend system built with NestJS that demonstrates real-world backend concepts:

- Authentication (JWT)
- Wallet system (deposit / withdraw / balance)
- Event-driven architecture (RabbitMQ)
- Retry system (DLX pattern)
- Redis locking (concurrency control)
- PostgreSQL with Prisma ORM

---

## ⚙️ Tech Stack

- NestJS
- PostgreSQL
- Prisma ORM
- RabbitMQ
- Redis
- JWT
- bcrypt

---

## 🧩 Features

### 🔐 Authentication
- User registration
- Login with JWT
- Protected routes

---

### 👛 Wallet System
Each user has a wallet:

- Deposit
- Withdraw
- Balance check
- Transaction history

All operations:
- Transaction-safe (Prisma transactions)
- Concurrency-safe (Redis lock)

---

## ⚡ RabbitMQ Event System

User creation flow:

user.created → RabbitMQ → Wallet creation consumer

### Why RabbitMQ
- Async processing
- Decoupled services
- Reliable event delivery

---

## 🐇 RabbitMQ Fix (Important)

Issue:
- Queue + exchange were not properly bound

Fix:
- Manually created:
  - Exchange
  - Queue
  - Binding key

---

## 🔁 Retry + DLX

Flow:

Main Queue → Failure → DLX → Retry Queue → Back

Ensures:
- No message loss
- Controlled retries

---

## 🔒 Redis Lock

Used for:

- Preventing race conditions
- Preventing double spend

Example:

SET lockKey value NX EX 5

---

## 🗄 Database (Prisma)

### User
- id
- email
- password
- wallet

### Wallet
- id
- balance
- userId

### Transaction
- id
- amount
- type

---

## 🚀 Wallet APIs

### Deposit
- Increase balance
- Create transaction

### Withdraw
- Check balance
- Decrease balance
- Create transaction

---

## 📁 Structure

src/
├── auth/
├── user/
├── wallet/
├── prisma/
├── rabbitmq/
├── redis/
└── main.ts

---

## 🧠 Summary

This project demonstrates:

- Event-driven backend architecture
- Safe financial transactions
- Redis-based concurrency control
- RabbitMQ messaging system

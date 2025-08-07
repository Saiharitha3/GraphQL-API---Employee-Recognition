# Employee Recognition API

A modern GraphQL API for employee recognition and appreciation systems, built with Apollo Server, TypeScript, and WebSocket subscriptions for real-time updates.

## 🚀 Features

- **GraphQL API** with Apollo Server v4
- **Real-time subscriptions** using WebSocket
- **Employee recognition system** with reactions and comments
- **Role-based access control** (Employee, Manager, HR)
- **Custom GraphQL interface** for easy testing
- **TypeScript** for type safety
- **In-memory data storage** (ready for database integration)

## 📋 Prerequisites

- Node.js >= 16.0.0
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employee-recognition-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

## 🌐 Available Endpoints

- **Main Server**: http://localhost:4000
- **Custom GraphQL Interface**: http://localhost:4000
- **Apollo Studio**: http://localhost:4000/graphql
- **WebSocket Subscriptions**: ws://localhost:4000/graphql

## 📊 API Features

### Core Entities

- **Users**: Employees, Managers, and HR personnel
- **Recognitions**: Appreciation messages between employees
- **Reactions**: Emoji reactions on recognitions
- **Comments**: Text comments on recognitions

### Authentication

Currently uses a simple token-based system:
- Format: `Bearer token_<userId>`
- Example: `Bearer token_1` for user with ID "1"

### Sample Users

The system comes with pre-configured users:

| ID | Name | Email | Role | Team | Department |
|----|------|-------|------|------|------------|
| 1 | John Doe | john.doe@company.com | EMPLOYEE | Engineering | Technology |
| 2 | Jane Smith | jane.smith@company.com | MANAGER | Engineering | Technology |
| 3 | Bob Wilson | bob.wilson@company.com | HR | HR | Human Resources |
| 4 | Sarah Johnson | sarah.johnson@company.com | EMPLOYEE | Design | Product |
| 5 | Mike Chen | mike.chen@company.com | MANAGER | Design | Product |
| 6 | Emily Davis | emily.davis@company.com | EMPLOYEE | Marketing | Sales |
| 7 | David Rodriguez | david.rodriguez@company.com | MANAGER | Marketing | Sales |

## 🔍 GraphQL Queries

### Get All Users
```graphql
query {
  users {
    id
    name
    email
    role
    team
    department
    recognitionsReceivedCount
    recognitionsGivenCount
  }
}
```

### Get Recognitions
```graphql
query {
  recognitions {
    id
    message
    emoji
    from {
      id
      name
    }
    to {
      id
      name
    }
    reactions {
      emoji
      user {
        name
      }
    }
    comments {
      message
      user {
        name
      }
    }
    createdAt
  }
}
```

### Get User by ID
```graphql
query {
  user(id: "1") {
    id
    name
    email
    role
    recognitionsReceived {
      id
      message
      from {
        name
      }
    }
    recognitionsGiven {
      id
      message
      to {
        name
      }
    }
  }
}
```

## ✏️ GraphQL Mutations

### Create Recognition
```graphql
mutation {
  createRecognition(input: {
    fromId: "1"
    toId: "2"
    message: "Great work on the project!"
    emoji: "👏"
  }) {
    id
    message
    emoji
    from {
      name
    }
    to {
      name
    }
  }
}
```

### Add Reaction
```graphql
mutation {
  addReaction(input: {
    recognitionId: "1"
    userId: "3"
    emoji: "🎉"
  }) {
    id
    emoji
    user {
      name
    }
  }
}
```

### Add Comment
```graphql
mutation {
  addComment(input: {
    recognitionId: "1"
    userId: "4"
    message: "I agree! Well done!"
  }) {
    id
    message
    user {
      name
    }
  }
}
```

## 📡 Subscriptions

### Real-time Recognition Updates
```graphql
subscription {
  recognitionCreated {
    id
    message
    emoji
    from {
      name
    }
    to {
      name
    }
    createdAt
  }
}
```

### Real-time Reaction Updates
```graphql
subscription {
  reactionAdded {
    id
    emoji
    recognition {
      id
      message
    }
    user {
      name
    }
  }
}
```

## 🧪 Testing

The project includes test files in the `tests/` directory:

- `queries.graphql` - Sample queries for testing
- `mutations.graphql` - Sample mutations for testing
- `subscriptions.graphql` - Sample subscriptions for testing

## 🏗️ Project Structure

```
employee-recognition-api/
├── server.ts              # Main server file with GraphQL setup
├── schema.graphql         # GraphQL schema definitions
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── public/                # Static files (custom UI)
│   └── index.html         # Custom GraphQL interface
├── tests/                 # Test files
│   ├── queries.graphql
│   ├── mutations.graphql
│   └── subscriptions.graphql
└── README.md             # This file
```

## 🔧 Development

### Available Scripts

- `npm start` - Start the server with ts-node
- `npm run dev` - Start with nodemon for development
- `npm run build` - Build TypeScript to JavaScript
- `npm test` - Run Jest tests

### Adding New Features

1. **Schema Changes**: Update `schema.graphql`
2. **Resolvers**: Add to the resolvers object in `server.ts`
3. **Validation**: Add validation functions as needed
4. **Testing**: Add test queries/mutations to the `tests/` directory

## 🚀 Production Deployment

### Environment Variables
- `PORT` - Server port (default: 4000)
- `NODE_ENV` - Environment (development/production)

### Database Integration
The current implementation uses in-memory storage. For production:

1. Replace the in-memory arrays with database calls
2. Add proper authentication (JWT, OAuth, etc.)
3. Implement proper error handling and logging
4. Add rate limiting and security measures

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

---

**Happy Coding! 🎉**

- **Link**: https://chatfriend-de.web.app/
- **Real-time Communication**: Powered by AWS API Gateway WebSocket and AWS Lambda for instant messaging
- **Smart Reply Suggestions**: Integrated with Amazon Lex to provide intelligent response recommendations  
- **Generative AI Capabilities**: Enhanced with Amazon Bedrock using GPT-4-o model for natural and context-aware conversations
# Security & Authentication
- **User Credential Management**: Secure handling through Cognito User Pools
- **IAM Identity Verification**: Identity verification via Cognito Identity Pools for AWS resource access
- **Token-based Authentication**: Manages authentication flow using access and ID tokens
- **Secure Storage**: Tokens stored securely in local storage
- **Session Management**: Automatic session regeneration by refreshing tokens through Cognito identity credentials

# Architecture

- **Frontend**: Modern web application with real-time chat interface
- **Backend**: Serverless architecture using AWS Lambda
- **Real-time Layer**: AWS API Gateway WebSocket for bidirectional communication
- **AI Services**: 
  - Amazon Lex for smart reply suggestions
  - Amazon Bedrock with GPT-4-o for advanced text generation
- **Security**: Amazon Cognito for comprehensive authentication and authorization

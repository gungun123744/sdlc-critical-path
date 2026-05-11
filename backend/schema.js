const { gql } = require('apollo-server');

const typeDefs = gql`
  type Task {
    id: ID!
    name: String!
    duration: Int!
    est: Int
    eft: Int
    isCritical: Boolean
  }

  type Query {
    getTimeline: [Task]
  }
`;
module.exports = typeDefs;

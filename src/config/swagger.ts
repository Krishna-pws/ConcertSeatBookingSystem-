export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Concert Seat Booking API',
    version: '1.0.0',
    description: 'A Proof-of-Concept Concert Seat Booking API documenting DB design, constraints, and concurrency protections.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'Seats', description: 'Seat grid generation and availability status' },
    { name: 'Users', description: 'User registration and retrieval' },
    { name: 'Bookings', description: 'Seat booking creation and query' },
  ],
  paths: {
    '/seats/generate': {
      post: {
        tags: ['Seats'],
        summary: 'Generate a grid of seats',
        description: 'Wipes all existing seats and bookings, and recreates a clean grid of seats based on rows and columns.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  rows: {
                    type: 'integer',
                    description: 'Number of rows to generate',
                    example: 3,
                  },
                  columns: {
                    type: 'integer',
                    description: 'Number of columns to generate per row',
                    example: 4,
                  },
                },
                required: ['rows', 'columns'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Seats grid generated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Successfully generated a grid of 3x4 (12 seats). Existing seats and bookings were wiped.',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
          },
          '500': {
            description: 'Server error',
          },
        },
      },
    },
    '/seats': {
      get: {
        tags: ['Seats'],
        summary: 'List seats',
        description: 'Returns a list of all seats. Optional query filter lets you retrieve only available seats.',
        parameters: [
          {
            name: 'available',
            in: 'query',
            description: 'If true, filter to only return available seats',
            required: false,
            schema: {
              type: 'string',
              enum: ['true', 'false'],
              example: 'true',
            },
          },
        ],
        responses: {
          '200': {
            description: 'List of seats',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/SeatStatus',
                  },
                },
              },
            },
          },
          '500': {
            description: 'Server error',
          },
        },
      },
    },
    '/users/bulk': {
      post: {
        tags: ['Users'],
        summary: 'Bulk create users',
        description: 'Creates multiple users at once. Accepts either a count or an array of user names/objects.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                oneOf: [
                  {
                    type: 'object',
                    properties: {
                      count: {
                        type: 'integer',
                        description: 'Number of users to auto-generate',
                        example: 5,
                      },
                    },
                    required: ['count'],
                  },
                  {
                    type: 'array',
                    items: {
                      type: 'string',
                      description: 'Name of the user',
                      example: 'Alice',
                    },
                  },
                  {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: {
                          type: 'string',
                          example: 'Alice',
                        },
                      },
                      required: ['name'],
                    },
                  },
                ],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Users created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Successfully created 5 users.',
                    },
                    users: {
                      type: 'array',
                      items: {
                        $ref: '#/components/schemas/User',
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error',
          },
          '500': {
            description: 'Server error',
          },
        },
      },
    },
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'List users',
        description: 'Returns a list of all created users.',
        responses: {
          '200': {
            description: 'List of users',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/User',
                  },
                },
              },
            },
          },
          '500': {
            description: 'Server error',
          },
        },
      },
    },

    '/bookings': {
      post: {
        tags: ['Bookings'],
        summary: 'Create a seat booking',
        description: 'Books a specific seat for a user. Implements concurrency locks to prevent double-booking.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  seatId: {
                    type: 'integer',
                    description: 'ID of the seat to book',
                    example: 1,
                  },
                  userId: {
                    type: 'integer',
                    description: 'ID of the user booking the seat',
                    example: 1,
                  },
                },
                required: ['seatId', 'userId'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Seat booked successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Booking created successfully.',
                    },
                    booking: {
                      $ref: '#/components/schemas/Booking',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error (invalid inputs)',
          },
          '404': {
            description: 'User or Seat not found',
          },
          '409': {
            description: 'Seat is already booked',
          },
          '500': {
            description: 'Server error',
          },
        },
      },
      get: {
        tags: ['Bookings'],
        summary: 'List bookings',
        description: 'Returns a list of all created bookings, including user and seat details.',
        responses: {
          '200': {
            description: 'List of bookings',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    allOf: [
                      { $ref: '#/components/schemas/Booking' },
                      {
                        type: 'object',
                        properties: {
                          seat: {
                            type: 'object',
                            properties: {
                              id: { type: 'integer' },
                              seatLabel: { type: 'string' },
                            },
                          },
                          user: {
                            type: 'object',
                            properties: {
                              id: { type: 'integer' },
                              name: { type: 'string' },
                            },
                          },
                        },
                      },
                    ],
                  },
                },
              },
            },
          },
          '500': {
            description: 'Server error',
          },
        },
      },
    },
    '/bookings/naive': {
      post: {
        tags: ['Bookings'],
        summary: 'Create a seat booking (Naive/Race Condition demo)',
        description: 'Books a specific seat for a user using a naive read-then-write approach with no transaction or lock, plus a 50ms event loop yield, demonstrating a double-booking race condition.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  seatId: {
                    type: 'integer',
                    description: 'ID of the seat to book',
                    example: 1,
                  },
                  userId: {
                    type: 'integer',
                    description: 'ID of the user booking the seat',
                    example: 1,
                  },
                },
                required: ['seatId', 'userId'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Seat booked successfully (naive)',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Booking created successfully (naive).',
                    },
                    booking: {
                      $ref: '#/components/schemas/Booking',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation error (invalid inputs)',
          },
          '404': {
            description: 'User or Seat not found',
          },
          '409': {
            description: 'Seat is already booked',
          },
          '500': {
            description: 'Server error / unique constraint error',
          },
        },
      },
    },

  },
  components: {
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          name: {
            type: 'string',
            example: 'User 1',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      SeatStatus: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          seatLabel: {
            type: 'string',
            example: 'A-1',
          },
          status: {
            type: 'string',
            enum: ['AVAILABLE', 'BOOKED'],
            example: 'AVAILABLE',
          },
          booking: {
            type: 'object',
            nullable: true,
            properties: {
              id: {
                type: 'integer',
                example: 1,
              },
              userId: {
                type: 'integer',
                example: 1,
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
              },
            },
          },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          seatId: {
            type: 'integer',
            example: 1,
          },
          userId: {
            type: 'integer',
            example: 1,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
    },
  },
};
export default swaggerDocument;

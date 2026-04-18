// /E:/SkillLinkLive/backend/src/data/workers.ts

export interface Worker {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    isLive: boolean;
    location: {
        static: string; // e.g., city or address
        realtime?: { lat: number; lng: number }; // optional real-time coordinates
    };
    skills: string[]; // other important data
    rating: number; // optional additional data
}

export const workers: Worker[] = [
    {
        id: '1',
        firstname: 'John',
        lastname: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        isLive: true,
        location: {
            static: 'New York, NY',
            realtime: { lat: 40.7128, lng: -74.0060 }
        },
        skills: ['JavaScript', 'React'],
        rating: 4.5
    },
    {
        id: '2',
        firstname: 'Jane',
        lastname: 'Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567891',
        isLive: false,
        location: {
            static: 'Los Angeles, CA'
        },
        skills: ['Python', 'Django'],
        rating: 4.8
    },
    {
        id: '3',
        firstname: 'Alice',
        lastname: 'Johnson',
        email: 'alice.johnson@example.com',
        phone: '+1234567892',
        isLive: true,
        location: {
            static: 'Chicago, IL',
            realtime: { lat: 41.8781, lng: -87.6298 }
        },
        skills: ['TypeScript', 'Node.js'],
        rating: 4.7
    },
];
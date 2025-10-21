export interface Post {
  id: string;
  author: string;
  createdAt: string;
  likeCount: number;
  images: string[];
  caption?: string;
}

export const mockPosts: Post[] = [
  {
    id: '1',
    author: 'Maya F.',
    createdAt: new Date().toISOString(),
    likeCount: 42,
    images: [
      'https://picsum.photos/id/237/400/300',
      'https://picsum.photos/id/238/400/300',
      'https://picsum.photos/id/239/400/300'
    ],
    caption: 'Sunny day catch!'
  },
  {
    id: '2',
    author: 'Alex P.',
    createdAt: new Date().toISOString(),
    likeCount: 8,
    images: ['https://picsum.photos/id/240/400/300'],
    caption: 'First trout of the season'
  },
  {
    id: '3',
    author: 'Sam R.',
    createdAt: new Date().toISOString(),
    likeCount: 0,
    images: [],
    caption: 'No pics this time, but what a fight!'
  }
];

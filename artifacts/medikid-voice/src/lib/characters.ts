export interface Character {
  id: string;
  name: string;
  image: string;
  tagline: string;
  color: string;
  bgColor: string;
}

export const characters: Character[] = [
  {
    id: "simba",
    name: "Simba",
    image: "images/simba.png",
    tagline: "Brave and roary!",
    color: "border-yellow-400",
    bgColor: "bg-yellow-50",
  },
  {
    id: "bluey",
    name: "Bluey",
    image: "images/bluey.png",
    tagline: "Friendly and smart!",
    color: "border-blue-400",
    bgColor: "bg-blue-50",
  },
  {
    id: "penny",
    name: "Penny",
    image: "images/penny.png",
    tagline: "Sweet and hoppy!",
    color: "border-pink-400",
    bgColor: "bg-pink-50",
  },
  {
    id: "zara",
    name: "Zara",
    image: "images/zara.png",
    tagline: "Fast and cheerful!",
    color: "border-purple-400",
    bgColor: "bg-purple-50",
  },
  {
    id: "coco",
    name: "Coco",
    image: "images/coco.png",
    tagline: "Funny and helpful!",
    color: "border-orange-400",
    bgColor: "bg-orange-50",
  },
];

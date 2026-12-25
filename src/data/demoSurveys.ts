import { scaleToHundred } from "@/lib/game/rules";
import type { Survey } from "@/lib/game/types";

/**
 * Made-up questions for demo mode: everyday topics with invented answers and points,
 * so the host can try every screen without seeing the real Christmas boards.
 * Enough for the longest game (10 rounds) and a full lightning round.
 */

const SOURCE = "Demo game: made-up answers";

const demo = (id: string, question: string, answers: [string, number][]): Survey =>
  scaleToHundred({
    id: `demo-${id}`,
    question,
    source: SOURCE,
    answers: answers.map(([text, points]) => ({ text, points })),
  });

export const DEMO_ROUND_SURVEYS: Survey[] = [
  demo("fruit", "Name a fruit you'd find in a lunchbox.", [
    ["Apple / Apples", 38],
    ["Banana / Bananas", 24],
    ["Grapes", 14],
    ["Orange / Oranges", 10],
    ["Strawberries / Strawberry", 6],
    ["Clementine / Cutie", 5],
    ["Pear", 3],
  ]),
  demo("pet", "Name a pet that lives in a cage or tank.", [
    ["Fish / Goldfish", 35],
    ["Hamster", 25],
    ["Bird / Parakeet", 15],
    ["Guinea Pig", 12],
    ["Snake", 8],
    ["Turtle", 5],
  ]),
  demo("morning", "Name something people do first thing in the morning.", [
    ["Check Their Phone / Phone", 30],
    ["Use the Bathroom / Bathroom", 22],
    ["Make Coffee / Coffee", 20],
    ["Brush Teeth", 12],
    ["Shower", 9],
    ["Stretch", 4],
    ["Hit Snooze / Snooze", 3],
  ]),
  demo("pizza", "Name a pizza topping.", [
    ["Pepperoni", 42],
    ["Sausage", 16],
    ["Mushrooms / Mushroom", 13],
    ["Extra Cheese / Cheese", 10],
    ["Onions / Onion", 7],
    ["Peppers / Green Peppers", 6],
    ["Pineapple", 4],
    ["Olives / Olive", 2],
  ]),
  demo("purse", "Name something you'd find in a junk drawer.", [
    ["Batteries / Battery", 28],
    ["Rubber Bands / Rubber Band", 21],
    ["Pens / Pen", 19],
    ["Tape", 14],
    ["Keys / Key", 11],
    ["Takeout Menus / Menus", 7],
  ]),
  demo("sport", "Name a sport played with a ball.", [
    ["Basketball", 30],
    ["Football", 27],
    ["Soccer", 18],
    ["Baseball", 14],
    ["Tennis", 6],
    ["Golf", 5],
  ]),
  demo("rainy", "Name something to do on a rainy day.", [
    ["Watch a Movie / Movie / TV", 34],
    ["Read a Book / Read", 22],
    ["Play Board Games / Games", 17],
    ["Sleep / Nap", 14],
    ["Bake / Cook", 8],
    ["Puzzle", 5],
  ]),
  demo("car", "Name something people keep in their car.", [
    ["Sunglasses", 25],
    ["Phone Charger / Charger", 23],
    ["Napkins / Tissues", 18],
    ["Water / Water Bottle", 14],
    ["Umbrella", 10],
    ["Snacks / Food", 6],
    ["Jumper Cables", 4],
  ]),
  demo("breakfast", "Name a breakfast food.", [
    ["Eggs / Egg", 33],
    ["Pancakes / Pancake", 22],
    ["Cereal", 18],
    ["Bacon", 13],
    ["Toast", 8],
    ["Waffles / Waffle", 6],
  ]),
  demo("beach", "Name something you bring to the beach.", [
    ["Towel", 32],
    ["Sunscreen", 29],
    ["Umbrella", 13],
    ["Cooler / Drinks", 11],
    ["Chair / Beach Chair", 9],
    ["Book", 6],
  ]),
];

export const DEMO_LIGHTNING_SURVEYS: Survey[] = [
  demo("l-color", "Name a color of the rainbow.", [
    ["Red", 36],
    ["Blue", 24],
    ["Green", 16],
    ["Yellow", 12],
    ["Purple / Violet", 8],
    ["Orange", 4],
  ]),
  demo("l-zoo", "Name an animal you'd see at the zoo.", [
    ["Lion / Lions", 34],
    ["Elephant / Elephants", 26],
    ["Giraffe / Giraffes", 18],
    ["Monkey / Monkeys", 12],
    ["Zebra / Zebras", 6],
    ["Penguin / Penguins", 4],
  ]),
  demo("l-kitchen", "Name an appliance in the kitchen.", [
    ["Fridge / Refrigerator", 40],
    ["Microwave", 25],
    ["Oven / Stove", 18],
    ["Toaster", 10],
    ["Dishwasher", 7],
  ]),
  demo("l-school", "Name something a kid takes to school.", [
    ["Backpack", 35],
    ["Lunch / Lunchbox", 27],
    ["Pencil / Pencils", 18],
    ["Notebook", 12],
    ["Water Bottle", 8],
  ]),
  demo("l-weather", "Name a kind of weather.", [
    ["Rain / Rainy", 32],
    ["Snow / Snowy", 26],
    ["Sunny / Sun", 22],
    ["Windy / Wind", 12],
    ["Cloudy", 8],
  ]),
];

import { scaleToHundred } from "@/lib/game/rules";
import type { Survey } from "@/lib/game/types";

/**
 * Every question comes from a real, published poll of U.S. adults. The points below are
 * the poll's actual percentages, so they can be checked against the sources. Polls leave
 * out small answers ("other", "not sure", ...), so each board is scaled up to total
 * exactly 100 at load time, keeping the ratios between answers (see `scaleToHundred`).
 * Text after a slash is an alternate wording the lightning-round matcher accepts.
 *
 * Sources:
 * - Public Policy Polling (PPP), national survey, Dec 2015
 *   https://www.publicpolicypolling.com/polls/americans-trust-trump-most-to-fight-war-on-christmas-gop-down-on-kwanzaa-festivus/
 * - Monmouth University Poll, Nov 30–Dec 4, 2023
 *   https://www.monmouth.edu/polling-institute/reports/monmouthpoll_us_120723/
 * - YouGov, Dec 2020 (favorite song, least-favorite song, favorite movie)
 *   https://yougov.com/en-us/articles/33460-favorite-christmas-holiday-song-poll
 *   https://yougov.com/en-us/articles/33425-favorite-christmas-holiday-movie-poll
 * - Pew Research Center, Dec 2013
 *   https://www.pewresearch.org/religion/2013/12/18/celebrating-christmas-and-the-holidays-then-and-now/
 * - Pew Research Center, Dec 2026
 *   https://www.pewresearch.org/religion/2026/12/03/how-americans-feel-about-the-holidays/
 * - Marist Poll, Dec 2012
 *   https://maristpoll.marist.edu/polls/1221-a-christmas-story-and-its-a-wonderful-life-top-list-of-favorite-holiday-films/
 * - Monmouth University Poll, Dec 2–6, 2021
 *   https://www.monmouth.edu/polling-institute/reports/monmouthpoll_us_121321/
 * - YouGov, Dec 2013 / Dec 2025 / Dec 2026
 *   https://yougov.com/en-us/articles/8182-what-do-you-do-christmas
 *   https://yougov.com/en-us/articles/53715-all-i-want-for-christmas-is-data-on-americans-holiday-traditions-trees-and-travel-plans
 *   https://yougov.com/en-us/articles/56133-how-are-americans-celebrating-spending-and-gifting-this-holiday-season
 *   https://yougov.com/en-us/articles/56176-what-do-americans-want-for-christmas
 *   https://yougov.com/en-us/articles/56190-what-tech-do-kids-want-this-holiday-season-and-what-do-parents-plan-to-give
 *
 * Some polls let people pick several answers ("select all that apply"); those are scaled
 * the same way, so each answer's share of the board matches its share of mentions.
 */

const ROUND_POLLS: Survey[] = [
  {
    id: "favorite-reindeer",
    question: "Name your favorite of Santa's reindeer.",
    source: "Public Policy Polling, Dec 2015",
    answers: [
      { text: "Rudolph", points: 46 },
      { text: "Dasher", points: 9 },
      { text: "Prancer", points: 6 },
      { text: "Comet", points: 5 },
      { text: "Cupid", points: 5 },
      { text: "Blitzen", points: 5 },
      { text: "Vixen", points: 4 },
      { text: "Donner", points: 3 },
    ],
  },
  {
    id: "favorite-cookie",
    question: "Name your favorite Christmas cookie.",
    source: "Monmouth University Poll, Dec 2023 (people with a favorite)",
    answers: [
      { text: "Sugar Cookie / Frosted Sugar", points: 32 },
      { text: "Gingerbread", points: 12 },
      { text: "Chocolate Chip", points: 11 },
      { text: "Snickerdoodle", points: 6 },
      { text: "Butter Cookie", points: 4 },
      { text: "Peanut Butter", points: 4 },
      { text: "Chocolate", points: 4 },
      { text: "Fruit & Nut", points: 3 },
    ],
  },
  {
    id: "favorite-song",
    question: "Name your favorite Christmas song.",
    source: "YouGov, Dec 2020",
    answers: [
      { text: "Silent Night", points: 13 },
      { text: "All I Want for Christmas Is You", points: 13 },
      { text: "O Holy Night", points: 12 },
      { text: "Jingle Bell Rock", points: 12 },
      { text: "White Christmas", points: 10 },
      { text: "Carol of the Bells", points: 7 },
      { text: "The Christmas Song / Chestnuts Roasting", points: 7 },
      { text: "Mary, Did You Know?", points: 7 },
    ],
  },
  {
    id: "disliked-song",
    question: "Name the Christmas song you dislike the most.",
    source: "YouGov, Dec 2020",
    answers: [
      { text: "Grandma Got Run Over by a Reindeer", points: 17 },
      { text: "I Want a Hippopotamus for Christmas", points: 15 },
      { text: "Santa Baby", points: 8 },
      { text: "I Saw Mommy Kissing Santa Claus", points: 6 },
      { text: "Baby, It's Cold Outside", points: 5 },
    ],
  },
  {
    id: "favorite-movie",
    question: "Name your favorite Christmas movie.",
    source: "YouGov, Dec 2020",
    answers: [
      { text: "Home Alone", points: 15 },
      { text: "It's a Wonderful Life", points: 12 },
      { text: "Christmas Vacation", points: 12 },
      { text: "Elf", points: 12 },
      { text: "A Christmas Story", points: 11 },
    ],
  },
  {
    id: "look-forward-to",
    question: "Name the thing you look forward to most about the holidays.",
    source: "Pew Research Center, Dec 2013",
    answers: [
      { text: "Family & Friends", points: 69 },
      { text: "Religious Meaning / Jesus", points: 11 },
      { text: "People Being Happy", points: 7 },
      { text: "Christmas Spirit", points: 4 },
      { text: "Music & Decorations", points: 4 },
      { text: "Gifts / Presents", points: 4 },
    ],
  },
  {
    id: "like-least",
    question: "Name the thing you like least about the holiday season.",
    source: "Pew Research Center, Dec 2013",
    answers: [
      { text: "Commercialization / Materialism", points: 33 },
      { text: "Expense / Money", points: 22 },
      { text: "Shopping & Crowds", points: 10 },
      { text: "Losing the Religious Meaning", points: 6 },
      { text: "It's Over Too Fast", points: 6 },
      { text: "Bad Weather", points: 3 },
      { text: "Music & Decorations", points: 3 },
      { text: "Hectic Pace / Busy", points: 3 },
    ],
  },
  {
    id: "animated-special",
    question: "Name your favorite animated Christmas special.",
    source: "Marist Poll, Dec 2012",
    answers: [
      { text: "Rudolph the Red-Nosed Reindeer / Rudolph", points: 24 },
      { text: "A Charlie Brown Christmas / Charlie Brown", points: 24 },
      { text: "How the Grinch Stole Christmas / The Grinch", points: 19 },
      { text: "The Polar Express / Polar Express", points: 11 },
      { text: "Santa Claus Is Comin' to Town", points: 8 },
      { text: "Frosty the Snowman / Frosty", points: 6 },
    ],
  },
  {
    id: "holiday-stress",
    question: "Name the thing that causes you the most stress during the holidays.",
    source: "Monmouth University Poll, Dec 2021",
    answers: [
      { text: "Finding the Right Gifts / Gifts / Shopping", points: 28 },
      { text: "Traveling / Travel", points: 24 },
      { text: "Being with Family / Family", points: 17 },
      { text: "Cooking", points: 9 },
      { text: "Putting Up Decorations / Decorating", points: 4 },
    ],
  },
  {
    id: "tree-up",
    question: "When do you put up your Christmas tree?",
    source: "YouGov, Dec 2025 (people who have a tree)",
    answers: [
      { text: "First Week of December", points: 30 },
      { text: "Thanksgiving to December 1st / After Thanksgiving", points: 28 },
      { text: "Mid-December to Christmas Eve", points: 19 },
      { text: "Before Thanksgiving", points: 18 },
      { text: "Christmas Eve or Christmas Day", points: 1 },
    ],
  },
  {
    id: "kids-for-santa",
    question: "Name something kids do for Santa.",
    source: "YouGov, Dec 2026 (parents of kids under 18)",
    answers: [
      { text: "Hang a Stocking / Stocking", points: 59 },
      { text: "Leave Cookies & Milk / Cookies / Milk", points: 49 },
      { text: "Write Santa a Letter / Letter", points: 43 },
      { text: "Visit Santa", points: 41 },
      { text: "Leave Food for the Reindeer / Reindeer Food", points: 41 },
      { text: "Track Santa on Christmas Eve / Track Santa", points: 32 },
      { text: "Elf on the Shelf", points: 28 },
    ],
  },
  {
    id: "holiday-plans",
    question: "Name something you plan to do this holiday season.",
    source: "YouGov, Dec 2025",
    answers: [
      { text: "Listen to Holiday Music / Music", points: 75 },
      { text: "Watch a Holiday Movie / Movie", points: 72 },
      { text: "Look at Holiday Lights", points: 70 },
      { text: "Exchange Presents / Gifts", points: 70 },
      { text: "Drink Hot Chocolate / Hot Cocoa", points: 67 },
      { text: "Decorate a Christmas Tree / Tree", points: 66 },
      { text: "Put Up Holiday Lights", points: 56 },
    ],
  },
  {
    id: "santa-age",
    question: "At what age should kids stop believing in Santa?",
    source: "YouGov, Dec 2025",
    answers: [
      { text: "Never Too Old / Never", points: 28 },
      { text: "11 to 13", points: 15 },
      { text: "10", points: 14 },
      { text: "14 or Older", points: 9 },
      { text: "6 or Younger", points: 5 },
      { text: "8", points: 4 },
      { text: "9", points: 4 },
      { text: "7", points: 3 },
    ],
  },
  {
    id: "wanted-gifts",
    question: "Name a kind of gift you'd like to get for Christmas.",
    source: "YouGov Profiles, 2026 (top-three picks)",
    answers: [
      { text: "Clothes or Shoes / Clothes / Shoes", points: 38 },
      { text: "Food & Snacks / Food", points: 21 },
      { text: "Books", points: 19 },
      { text: "Jewelry", points: 16 },
      { text: "Health & Beauty / Beauty", points: 16 },
      { text: "Video Games", points: 14 },
      { text: "Electronics", points: 13 },
      { text: "Tickets / Experiences", points: 13 },
    ],
  },
  {
    id: "kids-tech",
    question: "Name a tech gift kids are asking for this Christmas.",
    source: "YouGov, Dec 2026 (parents of kids under 18)",
    answers: [
      { text: "Smartphone / Phone", points: 33 },
      { text: "Earbuds or Headphones / Headphones", points: 31 },
      { text: "Tablet / iPad", points: 31 },
      { text: "Game Console", points: 29 },
      { text: "Handheld Game / Nintendo Switch", points: 26 },
      { text: "Computer / Laptop", points: 26 },
      { text: "Robot Toy", points: 21 },
      { text: "Smartwatch / Fitness Tracker", points: 19 },
    ],
  },
];

/** Quick-fire questions for the two-player lightning round: 4+ answers each. */
const LIGHTNING_POLLS: Survey[] = [
  {
    id: "l-found-out-santa",
    question: "How did you find out Santa wasn't real?",
    source: "YouGov, Dec 2025 (people who believed)",
    answers: [
      { text: "Figured It Out Myself / Figured It Out", points: 41 },
      { text: "A Friend or Classmate / Friend", points: 15 },
      { text: "A Parent / Mom / Dad", points: 11 },
      { text: "A Sibling / Brother / Sister", points: 11 },
    ],
  },
  {
    id: "l-dec-25-non-celebrators",
    question: "Name something people who don't celebrate Christmas do on December 25th.",
    source: "Pew Research Center, Dec 2026",
    answers: [
      { text: "Work", points: 37 },
      { text: "Eat Something Special / Special Meal", points: 35 },
      { text: "Go on Vacation / Vacation / Travel", points: 28 },
      { text: "Eat Chinese Food / Chinese Food", points: 26 },
      { text: "Go to the Movies / Movies", points: 20 },
    ],
  },
  {
    id: "l-season-words",
    question: "Name a word that describes the holiday season.",
    source: "Pew Research Center, Dec 2026",
    answers: [
      { text: "Joyful / Joy / Happy", points: 89 },
      { text: "Peaceful / Peace", points: 70 },
      { text: "Holy", points: 65 },
      { text: "Stressful / Stress", points: 59 },
      { text: "Wasteful", points: 41 },
      { text: "Sad", points: 25 },
    ],
  },
  {
    id: "l-childhood-traditions",
    question: "Name a Christmas tradition your family had when you were growing up.",
    source: "Pew Research Center, Dec 2013",
    answers: [
      { text: "Christmas Tree / Tree", points: 92 },
      { text: "Family Gathering / Family", points: 91 },
      { text: "Buying Gifts / Gifts / Presents", points: 89 },
      { text: "Christmas Cards / Cards", points: 81 },
    ],
  },
  {
    id: "l-workplace",
    question: "Name something workplaces do to celebrate Christmas.",
    source: "YouGov, Dec 2013",
    answers: [
      { text: "Holiday Party / Party", points: 57 },
      { text: "Decorate / Decorations", points: 50 },
      { text: "Extra Time Off / Time Off", points: 29 },
      { text: "Play Christmas Music / Music", points: 26 },
    ],
  },
  {
    id: "l-holiday-ai",
    question: "Name something people use AI for during the holidays.",
    source: "YouGov, Dec 2026",
    answers: [
      { text: "Gift Ideas / Gifts", points: 18 },
      { text: "Meals & Recipes / Recipes / Cooking", points: 13 },
      { text: "Writing Cards / Cards / Messages", points: 9 },
      { text: "Planning Travel / Travel", points: 6 },
    ],
  },
  {
    id: "l-tree-down",
    question: "When do you take down your Christmas tree?",
    source: "YouGov, Dec 2025 (people who have a tree)",
    answers: [
      { text: "First Week of January", points: 47 },
      { text: "Later in January", points: 24 },
      { text: "Before New Year's / Before New Year", points: 20 },
      { text: "Christmas Day", points: 1 },
      { text: "Never", points: 1 },
    ],
  },
];

/** Main-round questions, each scaled so its board totals 100. */
export const ROUND_SURVEYS: Survey[] = ROUND_POLLS.map(scaleToHundred);

/** Lightning-round questions, each scaled so its board totals 100. */
export const LIGHTNING_SURVEYS: Survey[] = LIGHTNING_POLLS.map(scaleToHundred);

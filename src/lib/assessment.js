// Bitcoin Diploma final assessment: questions shown on /grade.
//
// This file is loaded by the public page, so it must NOT contain the answer
// key. The key lives in assessment-key.js, which only the dashboard imports.
// Each submission stores, per question, the index of the option the student
// picked in the ORIGINAL order below (options are shuffled on screen).

export const ASSESSMENT_COHORT = 'cohort-8';
export const ASSESSMENT_COLLECTION = 'assessmentResults';

// Study material shown before the quiz. The Bitcoin Diploma is published by
// My First Bitcoin under CC BY-SA 4.0. We link to their copy rather than host
// it, so students always get the current edition and our site doesn't serve
// the file.
const GUIDE = 'https://curriculum.myfirstbitcoin.org/programs/bitcoin-diploma/en/student-guide';
export const STUDY_GUIDE = {
  read: `${GUIDE}/`,
  pdf: 'https://cdn.sanity.io/files/vje9ehw2/staging/718e2d9efb501cc66cd911f94be3a8cbbfd417f0.pdf',
  epub: 'https://cdn.sanity.io/files/vje9ehw2/staging/a7f5728270fc26d21a073fd3f3609b07c06c4905.epub',
  modules: [1, 2, 3, 4].map((n) => `${GUIDE}/module/${n}/`),
  license: 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export const ASSESSMENT_MODULES = [
  { id: 1, title: 'Understanding Money' },
  { id: 2, title: 'How Bitcoin Works' },
  { id: 3, title: 'Using Bitcoin Safely' },
  { id: 4, title: 'Bitcoin in Your Community' },
];

export const ASSESSMENT_QUESTIONS = [
  // Module 1
  { m: 1, q: 'What are the three core functions of money?', o: ['Earning, spending and investing', 'Medium of exchange, unit of account and store of value', 'Printing, lending and taxing', 'Scarcity, portability and durability'] },
  { m: 1, q: 'What problem made pure barter hard as economies grew?', o: ['There was no paper money to print', 'The double coincidence of wants', 'Card fees were too high', 'Interest rates were too low'] },
  { m: 1, q: 'What changed in 1971 with the "Nixon Shock"?', o: ['Credit cards were launched', 'The US Federal Reserve was created', 'The US dollar was cut off from gold', 'Paper notes were replaced with coins'] },
  { m: 1, q: 'What is fiat money?', o: ['Money fully backed by gold in a vault', 'Money that has value because a government declares it legal tender', 'Digital cash with a fixed supply of 21 million', 'A receipt issued by a gold merchant'] },
  { m: 1, q: 'How does fractional reserve banking expand the money supply?', o: ['The government mint prints more notes', 'Banks keep only part of deposits and lend out the rest as new credit', 'Banks must hold 100% in gold before lending', 'Old notes are destroyed when rates rise'] },
  { m: 1, q: 'Which metaphor shows why prices are unreliable when the money supply keeps growing?', o: ['The fruit smoothie', 'The flexible ruler', 'The café tab', 'The stack of bricks'] },
  { m: 1, q: 'What usually happens when lots of new money enters circulation?', o: ['Gold reserves grow', 'Prices rise and each unit buys less', 'National debt disappears', 'Payments settle instantly'] },
  { m: 1, q: 'What does a "high time preference" mean?', o: ['Saving patiently for the long term', 'Valuing things now much more than things later', 'Waiting for money to gain value', 'Budgeting strictly for future goals'] },
  // Module 2
  { m: 2, q: 'What is the maximum number of bitcoin that will ever exist?', o: ['100 million', '21 million', 'It grows 2% a year', 'There is no limit'] },
  { m: 2, q: "How does Bitcoin's UTXO model handle a payment?", o: ['It edits a balance held by a bank', 'It spends existing outputs and creates new outputs for the payment and the change', 'It prints a paper receipt', 'A central server subtracts from your account'] },
  { m: 2, q: 'What is the main job of a Bitcoin full node?', o: ['Building mining machines', 'Checking every transaction and block against the rules', 'Setting the price of bitcoin', 'Holding private keys for users'] },
  { m: 2, q: 'How often does Bitcoin adjust its mining difficulty?', o: ['After every block', 'Every 2,016 blocks, about every two weeks', 'Every 210,000 blocks', 'Once a year by vote'] },
  { m: 2, q: "What makes rewriting Bitcoin's transaction history so expensive?", o: ['Legal tender laws', 'Proof of Work', 'Deposit insurance', 'Password resets'] },
  { m: 2, q: 'What is the mempool?', o: ['The permanent record of all past transactions', 'The waiting room for valid transactions not yet in a block', 'A vault where seed phrases are stored', "An exchange's pool of cash"] },
  { m: 2, q: "Changing one character of the input completely changes a hash's output. What does this show?", o: ['Fractional reserve expansion', 'A key property of cryptographic hash functions', 'How card payments are routed', 'That a central server is in control'] },
  { m: 2, q: 'On average, how long does it take to mine a new Bitcoin block?', o: ['1 minute', '10 minutes', '1 hour', '24 hours'] },
  // Module 3
  { m: 3, q: 'What is the difference between a private key and a public address?', o: ['The address authorises spending, the key receives', 'The key signs and proves ownership, the address is shared to receive', 'Both should be posted publicly', 'Both are managed by banks'] },
  { m: 3, q: 'What is a 12 to 24-word seed phrase?', o: ['A temporary password from customer support', 'A backup of the keys that control your wallet', 'An address shops scan to get paid', 'A contract with your wallet provider'] },
  { m: 3, q: 'What makes a wallet self-custodial?', o: ['It requires ID verification', 'You hold the private keys yourself', 'It never connects to the internet', 'It charges 3% per payment'] },
  { m: 3, q: 'What does "Not your keys, not your coins" mean?', o: ['You must buy a hardware device to own bitcoin', "If someone else holds the keys, you don't fully control the bitcoin", 'Coins are kept in bank deposits', 'Developers own the private keys'] },
  { m: 3, q: 'What is a cold wallet?', o: ['A phone wallet that is always online', 'A setup where the keys stay on a device that is not connected to the internet', 'A bank account that has been frozen', 'A cheque from a central bank'] },
  { m: 3, q: 'What is the safest way to keep your seed phrase backup?', o: ['As a photo in cloud storage', 'Give it to support if you lose your phone', 'Write it down in order and store it offline somewhere secure', 'Email it to a friend'] },
  { m: 3, q: 'Why does a wallet ask you to confirm your seed phrase during setup?', o: ['To register you with a bank', 'To check you wrote the words down correctly and in order', 'To charge a setup fee', 'To link your bank account'] },
  // Module 4
  { m: 4, q: 'What problem does the Lightning Network mainly solve?', o: ['It raises the 21 million limit', 'It makes small, everyday payments fast and cheap', 'It removes the need for private keys', 'It makes every block bigger'] },
  { m: 4, q: 'Which analogy explains Lightning payment channels?', o: ['The flexible ruler', 'The café tab', 'The water bottle auction', 'The fractional reserve bank'] },
  { m: 4, q: 'How can a Lightning payment reach someone you have no direct channel with?', o: ['It is converted to fiat first', 'It is routed through other nodes on the network', 'It waits 72 hours in the mempool', 'A card company approves it'] },
  { m: 4, q: 'What is BTCPay Server?', o: ['An exchange for buying altcoins', 'Open-source software merchants run themselves to accept bitcoin', 'A government agency for digital assets', 'A paper wallet generator'] },
  { m: 4, q: 'Which tool helps you find shops and communities that accept bitcoin near you?', o: ['Central bank bulletins', 'BTC Map', 'Your bank statement', "An exchange's database"] },
  { m: 4, q: 'What is a Bitcoin circular economy?', o: ['A banking system that lends fiat', 'A local community that earns and spends bitcoin without always converting to fiat', 'A mining pool', "A central bank's digital currency"] },
  { m: 4, q: 'How does a CBDC differ from Bitcoin?', o: ['A CBDC has a fixed 21 million supply', 'A CBDC is issued and controlled by a central bank; Bitcoin has no central issuer', 'Bitcoin is issued by central banks', 'Both need a passport to run a node'] },
];

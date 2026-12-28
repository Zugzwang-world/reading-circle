// What the screens of the host say, in Hindi. The rules are those of hi.ts. The host's own gender is never given away:
// where a sentence would need one, it speaks of the talk instead.
export const hostHindi: Record<string, string> = {
  // getting ready, and the line seen twice
  'Your host is reading the book and what your circle left in it.': 'मेज़बान के लिए किताब और उसमें आपकी मंडली की छोड़ी बातें पढ़ी जा रही हैं।',
  'Your host is reading the book and what you said in it.': 'मेज़बान के लिए किताब और उसमें आपकी कही बातें पढ़ी जा रही हैं।',
  'Two of you saw this line differently.': 'आप में से दो ने यह पंक्ति अलग-अलग देखी।',
  'Your circle saw this line in different ways.': 'आपकी मंडली ने यह पंक्ति अलग-अलग तरह से देखी।',
  'Your host is ready.': 'मेज़बान की तैयारी हो गई है।',
  'Your host is getting ready.': 'मेज़बान की तैयारी चल रही है।',
  'Your side is still empty.': 'आपकी जगह अभी ख़ाली है।',
  'AI translation, by Sarvam': 'AI अनुवाद, Sarvam का',
  'A friend': 'एक दोस्त',
  'Another friend': 'एक और दोस्त',
  'A third friend': 'तीसरे दोस्त',
  'Nobody can check beforehand what it says.': 'AI क्या कहेगा, यह पहले से कोई नहीं जाँच सकता।',
  'You will talk with an AI, out loud, for two minutes at most. Sarvam hears you and answers.': 'आपकी बात एक AI से होगी, बोलकर, ज़्यादा से ज़्यादा दो मिनट। Sarvam आपको सुनता है और जवाब देता है।',
  'Sarvam keeps a recording of the talk.': 'Sarvam इस बातचीत की रिकॉर्डिंग रखता है।',
  'Sarvam keeps a recording of the talk for one day.': 'Sarvam इस बातचीत की रिकॉर्डिंग एक दिन तक रखता है।',
  'Sarvam keeps a recording of the talk for {n} days.': 'Sarvam इस बातचीत की रिकॉर्डिंग {n} दिन तक रखता है।',
  'Talk with the host': 'मेज़बान से बात करें',
  'I would rather type': 'लिखकर बात करें',
  'Sarvam Cowork read the whole book and prepared three questions.': 'Sarvam Cowork ने पूरी किताब पढ़कर तीन सवाल तैयार किए।',
  'Sarvam 105B read the whole book and prepared three questions.': 'Sarvam 105B ने पूरी किताब पढ़कर तीन सवाल तैयार किए।',
  'Sarvam Cowork and Sarvam 105B read the whole book and prepared three questions.': 'Sarvam Cowork और Sarvam 105B ने पूरी किताब पढ़कर तीन सवाल तैयार किए।',
  'Prepared in Sarvam Cowork on {date}, from our sample notes.': '{date} को Sarvam Cowork में, हमारे नमूना नोट से तैयार किया गया।',
  'The talk itself needs Sarvam, and Sarvam can’t be reached from here.': 'बातचीत के लिए Sarvam चाहिए, और यहाँ से Sarvam तक पहुँच नहीं हो पा रही।',

  // the talk
  'The host is coming.': 'मेज़बान से बात जुड़ रही है।',
  'The host': 'मेज़बान',
  'The host is speaking': 'मेज़बान की बात चल रही है',
  'Listening to you': 'आपकी बात सुनी जा रही है',
  'The host said': 'मेज़बान ने कहा',
  'That is enough': 'इतना काफ़ी है',
  'About two minutes are left.': 'क़रीब दो मिनट बाकी हैं।',
  'About one minute is left.': 'क़रीब एक मिनट बाकी है।',
  'Less than half a minute is left.': 'आधे मिनट से भी कम बाकी है।',

  // when it is over, or cannot be
  'How the host would begin': 'मेज़बान की पहली बात ऐसी होगी',
  'You listened. That is fine too.': 'आपने सुना। यह भी ठीक है।',
  'A machine wrote these words down. Put right anything it got wrong.': 'ये शब्द एक मशीन ने लिखे हैं। जो ग़लत लिखा हो, उसे ठीक कर दीजिए।',
  'What you said at this line': 'इस पंक्ति पर आपने जो कहा',
  'Leave this at the line': 'इसे पंक्ति पर छोड़ें',
  'Left at the line.': 'पंक्ति पर छोड़ दिया गया।',
  'The microphone did not start, so here is the talk in writing.': 'माइक चालू नहीं हुआ, इसलिए यहाँ लिखकर बात कीजिए।',
  'The host has talked a lot today, so here is the talk in writing.': 'आज मेज़बान से बहुत बातें हो चुकी हैं, इसलिए यहाँ लिखकर बात कीजिए।',
  'The host could not be heard just now, so here is the talk in writing.': 'अभी मेज़बान की आवाज़ नहीं आ पाई, इसलिए यहाँ लिखकर बात कीजिए।',

  // the sample's own page
  'Meet the host': 'मेज़बान से मिलिए',
  'Back to the books': 'किताबों पर वापस',
  'At the end of a book, a voice in your language starts where two readers felt something different.': 'किताब के आख़िर में, आपकी भाषा में एक आवाज़ वहाँ से बात शुरू करती है जहाँ दो पाठकों को अलग-अलग बात लगी।',
  '{title}, by {author}': '{author} की कहानी “{title}”',
  'Read the story first': 'पहले कहानी पढ़ें',
  'Read the story': 'कहानी पढ़ें',

  // What Sarvam did
  'Got the talk ready': 'बातचीत की तैयारी की',
  'Talked the book over out loud': 'किताब पर बोलकर बात की',
  'Talked with you for {n} seconds and heard you once.': 'आपसे {n} सेकंड बात की और आपको एक बार सुना।',
  'Talked with you for {n} seconds and heard you {times} times.': 'आपसे {n} सेकंड बात की और आपको {times} बार सुना।',
  // the way in, on the shelf
  'Talk a book over.': 'किताब पर बात कीजिए।',
  'Start where readers differ.': 'जहाँ राय अलग है, वहीं से।',
}

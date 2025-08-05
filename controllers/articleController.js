import Article from '../models/Articles.js';

export const createArticle = async (req, res) => {
  const { title, content } = req.body;
  try {
    const article = await Article.create({
      title,
      content,
      author: req.user._id
    });
    res.status(201).json(article);
  } catch (err) {
    res.status(500).json({ message: 'Erreur création article' });
  }
};

export const getAllArticles = async (req, res) => {
  try {
    const articles = await Article.find()
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: 'Erreur chargement articles' });
  }
};

export const viewArticle = async (req, res) => {
  try {
    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
    .populate('author', 'username email')
    .populate('comments.user', 'username');

    if (!article) {
      return res.status(404).json({ message: 'Article non trouvé' });
    }

    res.json(article);
  } catch (err) {
    console.error("Erreur lors de la lecture de l'article :", err);
    res.status(500).json({ message: 'Erreur lecture article' });
  }
};


export const updateArticle = async (req, res) => {
  const { title, content } = req.body;

  try {
    const article = await Article.findById(req.params.id);

    console.log("Article:", article);
    

    if (!article)
      return res.status(404).json({ message: 'Article non trouvé' });

    if (article.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Non autorisé' });

    article.title = title || article.title;
    article.content = content || article.content;

    await article.save();

    res.json({ message: 'Article modifié avec succès' });

  } catch (err) {
    console.error('Erreur modification article:', err);
    res.status(500).json({ message: 'Erreur modification article' });
  }
};


export const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;

  
    const article = await Article.findById(id);
    console.log("Article ID delete :", article);

    if (!article) return res.status(404).json({ message: 'Article non trouvé' });

    if (!req.user || article.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    await article.deleteOne(); 
    res.json({ message: 'Article supprimé' });

  } catch (err) {
    console.error("Erreur suppression article :", err);
    res.status(500).json({ message: 'Erreur suppression article' });
  }
};



export const commentOnArticle = async (req, res) => {
 const { text } = req.body;

  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article non trouvé' });

    const newComment = {
  text,
  user: req.user._id,
  date: new Date()
};


    article.comments.push(newComment);
    await article.save();

    res.status(201).json({ message: 'Commentaire ajouté', comments: article.comments });
  } catch (err) {
    res.status(500).json({ message: 'Erreur ajout commentaire' });
  }
};
export const likeArticle = async (req, res) => {
  try {
    console.log("User :", req.user);
    console.log("Article ID :", req.params.id);

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: 'Article non trouvé' });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = article.likes?.includes(userId);

    if (alreadyLiked) {
      article.likes = article.likes.filter(id => id.toString() !== userId);
    } else {
      article.likes.push(userId);
    }

    await article.save();

    res.json({ 
      message: alreadyLiked ? 'Like retiré' : 'Article liké', 
      likes: article.likes.length 
    });

  } catch (err) {
    console.error('Erreur like article :', err);
    res.status(500).json({ message: 'Erreur like article', error: err.message });
  }
};

